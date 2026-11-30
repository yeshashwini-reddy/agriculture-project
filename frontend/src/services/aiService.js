// Purpose: Frontend service wrapper for backend advisory, follow-up, and health checks via apiClient.
import { apiRequest } from './apiClient.js';

/**
 * Requests the next advisory or follow-up turn from POST /api/chat.
 */
export function requestChatAdvice(payload) {
  return apiRequest('/chat', {
    method: 'POST',
    body: payload,
  });
}

/**
 * Checks backend availability and demo/live mode via GET /api/health.
 */
export function checkBackendHealth() {
  return apiRequest('/health', { timeoutMs: 4000 });
}
