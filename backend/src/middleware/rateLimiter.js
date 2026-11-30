// Purpose: Protects backend endpoints from excessive traffic using Express rate limiting.
import rateLimit from 'express-rate-limit';

/**
 * Limits each client IP to 120 API requests per minute, generous for voice turns and health pings.
 */
export const apiRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many requests. Please wait a moment and try again.',
  },
});
