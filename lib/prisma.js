import { PrismaClient } from '@prisma/client';
import config from '../config/index.js';

/**
 * Prisma client singleton.
 * Prevents multiple instances in development (hot-reload).
 */
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: config.databaseUrl,
    },
  },
  log: config.nodeEnv === 'development' ? ['warn', 'error'] : ['error'],
});

export default prisma;
