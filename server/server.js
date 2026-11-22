require('dotenv').config();
const validateEnv = require('./src/shared/config/env');
const connectDB = require('./src/shared/config/db');
const app = require('./src/app');
const { startNotificationScheduler, stopNotificationScheduler } = require('./src/shared/jobs/notificationJobs');

// Validate environment variables before anything else
validateEnv();

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  const server = app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
    startNotificationScheduler();
  });

  // Graceful shutdown
  const shutdown = (signal) => {
    console.log(`\n${signal} received. Shutting down gracefully...`);
    stopNotificationScheduler();
    server.close(() => {
      console.log('🛑 HTTP server closed');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  // Handle unhandled promise rejections
  process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
    server.close(() => process.exit(1));
  });
};

startServer();
