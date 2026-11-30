// Purpose: Frontend service wrapper for fetching district weather and supported districts via apiClient.
import { apiRequest } from './apiClient.js';

/**
 * Fetches weather data for a district from the backend.
 * @param {string} district - District name or ID.
 */
export function fetchWeatherByDistrict(district) {
  const query = encodeURIComponent(district.trim());
  return apiRequest(`/weather?district=${query}`);
}

/**
 * Fetches the list of Telangana and Andhra Pradesh districts from the backend.
 */
export function fetchDistrictList() {
  return apiRequest('/weather/districts');
}
