import { Prisma } from '@prisma/client';
import config from '../config/index.js';
import logger from '../utils/logger.js';
import AppError from '../utils/AppError.js';

/**
 * Handle Prisma unique constraint violation (P2002).
 */
const handlePrismaUniqueError = (err) => {
  const target = err.meta?.target?.[0] || 'field';
  return new AppError(`Duplicate value for "${target}".`, 409);
};

/**
 * Handle Prisma record not found (P2025).
 */
const handlePrismaNotFoundError = (err) => {
  return new AppError(err.meta?.cause || 'Record not found.', 404);
};

/**
 * Handle expired JWT.
 */
const handleJWTExpiredError = () =>
  new AppError('Token has expired. Please log in again.', 401);

/**
 * Handle invalid JWT.
 */
const handleJWTError = () =>
  new AppError('Invalid token. Please log in again.', 401);

// ─── Global error-handling middleware ────────────────────────────────────────
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, _next) => {
  let error = { ...err, message: err.message };

  // Prisma errors
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') error = handlePrismaUniqueError(err);
    if (err.code === 'P2025') error = handlePrismaNotFoundError(err);
  }

  if (err.name === 'TokenExpiredError') error = handleJWTExpiredError();
  if (err.name === 'JsonWebTokenError') error = handleJWTError();

  const statusCode = error.statusCode || 500;
  const isServerError = statusCode === 500;

  if (isServerError) {
    logger.error(`${req.method} ${req.originalUrl} — ${err.message}`, { stack: err.stack });
  } else {
    logger.warn(`${req.method} ${req.originalUrl} — ${statusCode}: ${error.message}`);
  }

  res.status(statusCode).json({
    success: false,
    status: statusCode,
    message: error.message || 'Internal Server Error',
    ...(config.nodeEnv === 'development' && { stack: err.stack }),
  });
};

export default errorHandler;
