// Purpose: Frontend service wrapper for searching agricultural knowledge via apiClient.
import { apiRequest } from './apiClient.js';

/**
 * Searches backend agricultural knowledge by crop, symptoms, and weather context.
 */
export function searchCropKnowledge({ crop, symptoms, query, language, weather }) {
  return apiRequest('/knowledge/search', {
    method: 'POST',
    body: { crop, symptoms, query, language, weather },
  });
}
