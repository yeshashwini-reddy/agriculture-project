// Purpose: Configures Cross-Origin Resource Sharing (CORS) so only approved frontend origins can call the API.
import cors from 'cors';

/**
 * Builds the Express CORS middleware using CORS_ORIGIN from environment variables.
 * Allows local Vite development servers by default.
 */
export function createCorsMiddleware() {
  const rawOrigins = process.env.CORS_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173';
  const allowedOrigins = rawOrigins
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  return cors({
    origin(origin, callback) {
      // Allow requests without an Origin header (e.g., curl or same-machine health checks).
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} is not allowed by CORS policy.`));
    },
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Accept'],
  });
}
