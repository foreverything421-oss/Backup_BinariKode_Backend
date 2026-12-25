/**
 * Standalone BullMQ Code Execution Worker
 *
 * Separates untrusted compilation and sandboxed execution (bwrap + cgroups v2)
 * from the primary Express API process. Run with:
 *   JUDGE_WORKER_MODE=external on API processes
 *   node worker.js on dedicated execution worker processes/hosts
 */
require('dotenv').config();
const Redis = require('ioredis');
const { Worker } = require('bullmq');
const { runCodeDirect, getExecutionEngine, cgroupsV2Mode } = require('./src/shared/services/judgeService');
const { JUDGE_CONCURRENCY } = require('./src/shared/services/judgeQueue');

const QUEUE_NAME = 'binarikode-judge-exec';

async function startWorker() {
  const engine = await getExecutionEngine();
  if (engine === 'unavailable') {
    console.error('❌ Sandbox execution engine is unavailable; refusing to start worker (fail-closed).');
    process.exit(1);
  }

  const redisUrl = process.env.REDIS_URL || 'redis://127.0.0.1:6379';
  const connection = new Redis(redisUrl, {
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
  });

  const worker = new Worker(
    QUEUE_NAME,
    async (job) => {
      const { sourceCode, language, stdin, timeLimitMs, memoryLimitKb, provider } = job.data;
      return runCodeDirect(sourceCode, language, stdin, timeLimitMs, memoryLimitKb, { provider });
    },
    {
      connection,
      concurrency: JUDGE_CONCURRENCY,
    }
  );

  await worker.waitUntilReady();
  console.log(`✅ Standalone Judge Worker ready (engine=${engine}, cgroupsV2=${cgroupsV2Mode()}, concurrency=${JUDGE_CONCURRENCY})`);

  const shutdown = async (signal) => {
    console.log(`Shutting down Judge Worker (${signal})...`);
    await worker.close();
    await connection.quit().catch(() => connection.disconnect());
    process.exit(0);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

startWorker().catch((err) => {
  console.error('❌ Judge Worker failed to start:', err);
  process.exit(1);
});
