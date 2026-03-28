import app from './app.js';
import config from './config/index.js';
import connectDB from './config/database.js';
import logger from './utils/logger.js';
import { initScheduler } from './scheduler.js';

const startServer = async () => {
  await connectDB();

  // Initialize cron-based scheduled jobs
  initScheduler();

  app.listen(config.port, () => {
    logger.info(`Server running in ${config.nodeEnv} mode on port ${config.port}`);
  });
};

// Handle unhandled rejections and uncaught exceptions
process.on('unhandledRejection', (err) => {
  logger.error(`UNHANDLED REJECTION: ${err.message}`);
  process.exit(1);
});

process.on('uncaughtException', (err) => {
  logger.error(`UNCAUGHT EXCEPTION: ${err.message}`);
  process.exit(1);
});

startServer();
