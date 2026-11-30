// Purpose: Frontend service wrapper for fetching crop mandi market prices via apiClient.
import { apiRequest } from './apiClient.js';

/**
 * Fetches mandi price details for a crop and optional district.
 * @param {string} crop - Crop name.
 * @param {string} [district=''] - Optional district name.
 */
export function fetchMandiPrice(crop, district = '') {
  const params = new URLSearchParams({ crop: crop.trim() });
  if (district && district.trim()) {
    params.set('district', district.trim());
  }
  return apiRequest(`/mandi?${params.toString()}`);
}
