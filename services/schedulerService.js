import { getUpcomingRenewals, markExpiredSubscriptions } from './subscriptionService.js';
import { sendEmail } from '../utils/email.js';
import reminderTemplate from '../templates/emails/reminder.js';
import logger from '../utils/logger.js';

/**
 * Check for upcoming renewals and send reminder emails.
 * Sends reminders at 3-day and 1-day marks.
 */
export const sendRenewalReminders = async () => {
  logger.info('Running renewal reminder job...');

  const subscriptions = await getUpcomingRenewals(3);

  const now = new Date();
  let sentCount = 0;

  for (const sub of subscriptions) {
    const renewalDate = new Date(sub.nextRenewalDate);
    const diffMs = renewalDate - now;
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays !== 3 && diffDays !== 1 && diffDays !== 0) continue;

    if (!sub.user?.email) continue;

    const html = reminderTemplate({
      userName: sub.user.name || 'User',
      planName: sub.planName,
      renewalDate: sub.nextRenewalDate,
      daysLeft: diffDays,
      price: sub.price,
    });

    try {
      await sendEmail({
        to: sub.user.email,
        subject: `Reminder: Your "${sub.planName}" subscription renews ${diffDays === 0 ? 'TODAY' : `in ${diffDays} day${diffDays > 1 ? 's' : ''}`}`,
        html,
      });
      sentCount++;
    } catch (err) {
      logger.error(`Failed to send reminder for subscription ${sub.id}: ${err.message}`);
    }
  }

  logger.info(`Renewal reminder job complete. Sent ${sentCount} email(s).`);
  return sentCount;
};

/**
 * Mark expired subscriptions and log result.
 */
export const expireSubscriptions = async () => {
  const count = await markExpiredSubscriptions();
  logger.info(`Marked ${count} subscription(s) as expired.`);
  return count;
};
