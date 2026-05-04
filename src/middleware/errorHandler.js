import logger from '../config/logger.js';
import { RESPONSE_MESSAGES } from '../constants/index.js';

export const errorHandler = (err, req, res, next) => {
  const requestId = req.id || 'unknown';
  const status = err.status || err.statusCode || 500;
  let message = err.message || RESPONSE_MESSAGES.INTERNAL_ERROR;

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern)[0];
    logger.warn(`[${requestId}] Duplicate entry: ${field}`);
    return res.status(409).json({
      requestId,
      message: `${field.charAt(0).toUpperCase() + field.slice(1)} already exists`,
    });
  }

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    logger.warn(`[${requestId}] Validation error: ${messages.join(', ')}`);
    return res.status(400).json({
      requestId,
      message: RESPONSE_MESSAGES.VALIDATION_ERROR,
      errors: messages,
    });
  }

  if (err.name === 'CastError') {
    logger.warn(`[${requestId}] Invalid ID format: ${err.value}`);
    return res.status(400).json({
      requestId,
      message: 'Invalid ID format',
    });
  }

  if (err.name === 'JsonWebTokenError') {
    logger.warn(`[${requestId}] JWT error: ${err.message}`);
    return res.status(401).json({
      requestId,
      message: 'Invalid or expired token',
    });
  }

  if (err.name === 'TokenExpiredError') {
    logger.warn(`[${requestId}] Token expired`);
    return res.status(401).json({
      requestId,
      message: 'Token has expired',
    });
  }

  logger.error(`[${requestId}] Error: ${message}`, { stack: err.stack });

  res.status(status).json({
    requestId,
    message,
  });
};
