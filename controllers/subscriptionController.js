import asyncHandler from '../utils/asyncHandler.js';
import * as subscriptionService from '../services/subscriptionService.js';

/**
 * POST /api/subscriptions
 */
export const create = asyncHandler(async (req, res) => {
  const subscription = await subscriptionService.createSubscription(
    req.user.id,
    req.body
  );

  res.status(201).json({
    success: true,
    message: 'Subscription created successfully.',
    data: { subscription },
  });
});

/**
 * GET /api/subscriptions
 * Supports ?page=1&limit=10&status=active
 */
export const getAll = asyncHandler(async (req, res) => {
  const { page, limit, status } = req.query;

  const result = await subscriptionService.getUserSubscriptions(req.user.id, {
    page: parseInt(page, 10) || 1,
    limit: parseInt(limit, 10) || 10,
    status,
  });

  res.status(200).json({
    success: true,
    data: result,
  });
});

/**
 * GET /api/subscriptions/:id
 */
export const getOne = asyncHandler(async (req, res) => {
  const subscription = await subscriptionService.getSubscriptionById(
    req.user.id,
    req.params.id
  );

  res.status(200).json({
    success: true,
    data: { subscription },
  });
});

/**
 * PUT /api/subscriptions/:id
 */
export const update = asyncHandler(async (req, res) => {
  const subscription = await subscriptionService.updateSubscription(
    req.user.id,
    req.params.id,
    req.body
  );

  res.status(200).json({
    success: true,
    message: 'Subscription updated successfully.',
    data: { subscription },
  });
});

/**
 * PATCH /api/subscriptions/:id/cancel
 */
export const cancel = asyncHandler(async (req, res) => {
  const subscription = await subscriptionService.cancelSubscription(
    req.user.id,
    req.params.id
  );

  res.status(200).json({
    success: true,
    message: 'Subscription cancelled successfully.',
    data: { subscription },
  });
});
