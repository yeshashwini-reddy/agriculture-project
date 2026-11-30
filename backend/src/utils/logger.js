// Purpose: Provides structured, timestamped console logging helpers for the Express backend.

/**
 * Formats and writes an informational log line.
 * @param {string} scope - Module or route name.
 * @param {string} message - Human-readable event description.
 * @param {object} [meta] - Optional metadata object.
 */
export function logInfo(scope, message, meta = null) {
  const timestamp = new Date().toISOString();
  if (meta) {
    console.log(`[${timestamp}] [INFO] [${scope}] ${message}`, meta);
  } else {
    console.log(`[${timestamp}] [INFO] [${scope}] ${message}`);
  }
}

/**
 * Formats and writes an error log line.
 * @param {string} scope - Module or route name.
 * @param {string} message - Error summary.
 * @param {Error|unknown} [error] - Original error object if available.
 */
export function logError(scope, message, error = null) {
  const timestamp = new Date().toISOString();
  if (error) {
    console.error(`[${timestamp}] [ERROR] [${scope}] ${message}`, error);
  } else {
    console.error(`[${timestamp}] [ERROR] [${scope}] ${message}`);
  }
}
