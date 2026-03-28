import rateLimit from 'express-rate-limit';
import config from '../config/index.js';

/**
 * Rate limiter — limits the number of requests per IP within a time window.
 * Disabled in development for easier testing.
 */
const rateLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.nodeEnv === 'development' ? 1000 : config.rateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    status: 429,
    message: 'Too many requests. Please try again later.',
  },
});

export default rateLimiter;
