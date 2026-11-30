// Purpose: Validates district queries and returns weather data or supported district lists.
import { getWeatherForDistrict, listDistricts } from '../services/weatherService.js';

/**
 * GET /api/weather?district=...
 */
export async function handleGetWeather(req, res, next) {
  try {
    const district = String(req.query.district || '').trim();
    if (!district) {
      return res.status(400).json({
        error: 'The "district" query parameter is required.',
        timestamp: new Date().toISOString(),
      });
    }

    const result = await getWeatherForDistrict(district);
    if (!result.found) {
      return res.status(404).json({
        error: result.message,
        source: 'District Directory',
        timestamp: new Date().toISOString(),
        isSimulated: false,
      });
    }

    return res.json(result.weather);
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/weather/districts
 */
export function handleListDistricts(req, res) {
  res.json({
    districts: listDistricts(),
    source: 'Telangana & Andhra Pradesh District Directory',
    timestamp: new Date().toISOString(),
    isSimulated: false,
  });
}
