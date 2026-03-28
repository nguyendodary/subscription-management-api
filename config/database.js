import prisma from '../lib/prisma.js';
import logger from '../utils/logger.js';

/**
 * Connect to database via Prisma (SQLite/PostgreSQL).
 */
const connectDB = async () => {
  try {
    await prisma.$connect();
    logger.info('Database connected via Prisma');
  } catch (error) {
    logger.error(`Database connection error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
