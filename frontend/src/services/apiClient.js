// Purpose: Central HTTP client for all frontend-to-backend REST API calls. Never exposes secrets.
import { API_BASE_URL } from '../utils/constants.js';

/**
 * Executes a JSON request against the Express backend with timeout handling.
 * @param {string} endpoint - API path starting with '/'.
 * @param {object} [options] - Fetch options (method, body, timeoutMs).
 * @returns {Promise<object>} Parsed JSON response.
 */
export async function apiRequest(endpoint, options = {}) {
  const { method = 'GET', body = null, timeoutMs = 8000 } = options;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(data.error || `API request failed (${response.status})`);
      error.status = response.status;
      error.payload = data;
      throw error;
    }

    return data;
  } finally {
    clearTimeout(timer);
  }
}
