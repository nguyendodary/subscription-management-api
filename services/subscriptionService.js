import prisma from '../lib/prisma.js';
import AppError from '../utils/AppError.js';

/**
 * Calculate the next renewal date from a start date and billing cycle.
 */
const calcNextRenewal = (startDate, billingCycle) => {
  const date = new Date(startDate);
  if (billingCycle === 'monthly') {
    date.setMonth(date.getMonth() + 1);
  } else {
    date.setFullYear(date.getFullYear() + 1);
  }
  return date;
};

/**
 * Create a new subscription for a user.
 */
export const createSubscription = async (userId, data) => {
  const nextRenewalDate = data.nextRenewalDate
    ? new Date(data.nextRenewalDate)
    : calcNextRenewal(data.startDate || new Date(), data.billingCycle);

  const subscription = await prisma.subscription.create({
    data: {
      userId,
      planName: data.planName,
      price: data.price,
      billingCycle: data.billingCycle,
      startDate: data.startDate ? new Date(data.startDate) : new Date(),
      nextRenewalDate,
      status: data.status || 'active',
    },
  });

  return subscription;
};

/**
 * Get all subscriptions for a user with pagination and filtering.
 */
export const getUserSubscriptions = async (userId, { page = 1, limit = 10, status } = {}) => {
  const where = { userId };
  if (status) {
    where.status = status;
  }

  const skip = (page - 1) * limit;

  const [subscriptions, total] = await Promise.all([
    prisma.subscription.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.subscription.count({ where }),
  ]);

  return {
    subscriptions,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
};

/**
 * Get a single subscription by ID, ensuring user ownership.
 */
export const getSubscriptionById = async (userId, subscriptionId) => {
  const subscription = await prisma.subscription.findUnique({
    where: { id: subscriptionId },
  });

  if (!subscription) {
    throw new AppError('Subscription not found.', 404);
  }

  if (subscription.userId !== userId) {
    throw new AppError('Not authorized to access this subscription.', 403);
  }

  return subscription;
};

/**
 * Update a subscription, ensuring user ownership.
 */
export const updateSubscription = async (userId, subscriptionId, updates) => {
  // Prevent changing userId or status via generic update
  delete updates.userId;
  delete updates.status;

  const subscription = await prisma.subscription.findUnique({
    where: { id: subscriptionId },
  });

  if (!subscription) {
    throw new AppError('Subscription not found.', 404);
  }

  if (subscription.userId !== userId) {
    throw new AppError('Not authorized to modify this subscription.', 403);
  }

  // If billingCycle or startDate changes, recalculate nextRenewalDate
  if (updates.billingCycle || updates.startDate) {
    const cycle = updates.billingCycle || subscription.billingCycle;
    const start = updates.startDate || subscription.startDate;
    updates.nextRenewalDate = calcNextRenewal(start, cycle);
  }

  // Convert date strings to Date objects
  if (updates.startDate) updates.startDate = new Date(updates.startDate);
  if (updates.nextRenewalDate) updates.nextRenewalDate = new Date(updates.nextRenewalDate);

  const updated = await prisma.subscription.update({
    where: { id: subscriptionId },
    data: updates,
  });

  return updated;
};

/**
 * Cancel a subscription, ensuring user ownership.
 */
export const cancelSubscription = async (userId, subscriptionId) => {
  const subscription = await prisma.subscription.findUnique({
    where: { id: subscriptionId },
  });

  if (!subscription) {
    throw new AppError('Subscription not found.', 404);
  }

  if (subscription.userId !== userId) {
    throw new AppError('Not authorized to cancel this subscription.', 403);
  }

  if (subscription.status === 'cancelled') {
    throw new AppError('Subscription is already cancelled.', 400);
  }

  const updated = await prisma.subscription.update({
    where: { id: subscriptionId },
    data: { status: 'cancelled' },
  });

  return updated;
};

/**
 * Get upcoming renewals within the next `days` days.
 * Used by the scheduler for reminder emails.
 */
export const getUpcomingRenewals = async (days = 3) => {
  const now = new Date();
  const target = new Date();
  target.setDate(target.getDate() + days);

  return prisma.subscription.findMany({
    where: {
      status: 'active',
      nextRenewalDate: { gte: now, lte: target },
    },
    include: {
      user: { select: { email: true, name: true } },
    },
  });
};

/**
 * Mark expired subscriptions (past renewal date and still active).
 */
export const markExpiredSubscriptions = async () => {
  const now = new Date();
  const result = await prisma.subscription.updateMany({
    where: { status: 'active', nextRenewalDate: { lt: now } },
    data: { status: 'expired' },
  });
  return result.count;
};
