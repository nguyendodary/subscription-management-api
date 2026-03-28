import cron from 'node-cron';
import { sendRenewalReminders, expireSubscriptions } from './services/schedulerService.js';
import logger from './utils/logger.js';

/**
 * Initialize scheduled jobs.
 *
 * - Runs daily at 8:00 AM
 * - Sends renewal reminders (3-day and 1-day)
 * - Marks subscriptions whose renewal date has passed as expired
 */
export const initScheduler = () => {
  cron.schedule('0 8 * * *', async () => {
    logger.info('Scheduler triggered — processing renewals...');
    try {
      await expireSubscriptions();
      await sendRenewalReminders();
    } catch (error) {
      logger.error(`Scheduler error: ${error.message}`);
    }
  });

  logger.info('Scheduler initialized — runs daily at 08:00');
};

/**
 * Manual trigger for reminders (e.g., admin endpoint or webhook).
 */
export const triggerReminders = async () => {
  logger.info('Manual reminder trigger');
  await expireSubscriptions();
  return sendRenewalReminders();
};
