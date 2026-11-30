// Purpose: Central Express error handler that formats unexpected errors safely without leaking internals.
import { logError } from '../utils/logger.js';

/**
 * Handles 404 routes not matched by any API router.
 */
export function notFoundHandler(req, res) {
  res.status(404).json({
    error: 'Requested API endpoint was not found.',
    path: req.originalUrl,
  });
}

/**
 * Central Express error handling middleware.
 */
export function errorHandler(err, req, res, _next) {
  const statusCode = err.statusCode || 500;
  logError('errorHandler', `${req.method} ${req.originalUrl} failed`, err);

  res.status(statusCode).json({
    error: statusCode >= 500 ? 'An internal server error occurred. Please try again.' : err.message,
    timestamp: new Date().toISOString(),
  });
}
