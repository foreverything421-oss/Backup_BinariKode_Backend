require('dotenv').config();
const validateEnv = require('./src/shared/config/env');
const mongoose = require('mongoose');
const connectDB = require('./src/shared/config/db');
const { redis } = require('./src/shared/config/redis');
const app = require('./src/app');
const { startNotificationScheduler, stopNotificationScheduler } = require('./src/shared/jobs/notificationJobs');
const { startAssessmentScheduler, stopAssessmentScheduler } = require('./src/shared/jobs/assessmentJobs');
const { initJudgeQueue, closeJudgeQueue } = require('./src/shared/services/judgeQueue');
const { runCodeDirect } = require('./src/shared/services/judgeService');

// Validate environment variables before anything else
validateEnv();

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  // Index builds never run implicitly against a shared database (a differing live index raises IndexKeySpecsConflict
  // and used to crash startup). Reviewed changes go through src/scripts/question-manager/pipeline/sharedBankIndexes.js.
  // Opt in for a disposable local database only: MONGOOSE_AUTO_INDEX=true.
  if (process.env.MONGOOSE_AUTO_INDEX === 'true') {
    await require('./src/models/SavedQuestion').createIndexes();
    await require('./src/models/AuthorizedEmail').createIndexes();
  } else {
    console.log('ℹ️  Automatic index creation is disabled (MONGOOSE_AUTO_INDEX!=true); existing indexes are untouched.');
  }

  const server = app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
    startNotificationScheduler();
    startAssessmentScheduler();
    initJudgeQueue(runCodeDirect).catch(() => {});
  });

  // ── Graceful shutdown ────────────────────────────────────────────────────
  // Order: stop taking traffic → let in-flight requests finish → close
  // MongoDB and Redis → exit. A hard timeout guarantees the process ends.
  const SHUTDOWN_TIMEOUT_MS = Number(process.env.SHUTDOWN_TIMEOUT_MS) || 10000;
  let shuttingDown = false;

  // Tell clients (and keep-alive sockets) to disconnect once we are draining
  server.on('request', (req, res) => {
    if (shuttingDown) res.setHeader('Connection', 'close');
  });

  const closeServer = () =>
    new Promise((resolve) => {
      server.close((err) => {
        if (err && err.code !== 'ERR_SERVER_NOT_RUNNING') {
          console.error('HTTP server close error:', err.message);
        }
        resolve();
      });
      // Drop idle keep-alive sockets now; busy ones finish their request first
      server.closeIdleConnections?.();
    });

  const shutdown = async (signal, exitCode = 0) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`\n${signal} received. Shutting down gracefully...`);

    // Safety net: force exit if draining takes too long
    const forceTimer = setTimeout(() => {
      console.error(`⏱️  Shutdown exceeded ${SHUTDOWN_TIMEOUT_MS}ms. Forcing exit.`);
      server.closeAllConnections?.();
      process.exit(exitCode || 1);
    }, SHUTDOWN_TIMEOUT_MS);
    forceTimer.unref();

    try {
      stopNotificationScheduler();
      stopAssessmentScheduler();

      await closeServer();
      console.log('🛑 HTTP server closed (in-flight requests finished)');

      try {
        await closeJudgeQueue();
        console.log('🛑 Judge queue closed');
      } catch (err) {
        console.error('Judge queue close error:', err.message);
      }

      try {
        await mongoose.connection.close(false);
        console.log('🛑 MongoDB connection closed');
      } catch (err) {
        console.error('MongoDB close error:', err.message);
      }

      try {
        if (redis.status === 'ready' || redis.status === 'connecting') await redis.quit();
        else redis.disconnect();
        console.log('🛑 Redis connection closed');
      } catch (err) {
        console.error('Redis close error:', err.message);
        redis.disconnect();
      }
    } catch (err) {
      console.error('Error during shutdown:', err);
      exitCode = exitCode || 1;
    }

    clearTimeout(forceTimer);
    process.exit(exitCode);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
  // nodemon restarts use SIGUSR2
  process.once('SIGUSR2', () => shutdown('SIGUSR2'));

  // Unexpected failures: log, then drain and exit non-zero so a supervisor restarts us
  process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
    shutdown('unhandledRejection', 1);
  });
  process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err);
    shutdown('uncaughtException', 1);
  });
};

startServer();
