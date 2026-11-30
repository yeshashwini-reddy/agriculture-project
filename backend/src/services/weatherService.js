// Purpose: Fetches district weather data from Open-Meteo when live mode is active, or serves clearly labelled simulated data.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { logInfo, logError } from '../utils/logger.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const districtsData = JSON.parse(
  fs.readFileSync(path.join(__dirname, '../data/districts.json'), 'utf8')
);
const mockWeatherData = JSON.parse(
  fs.readFileSync(path.join(__dirname, '../data/mockWeather.json'), 'utf8')
);

const COMPASS_DIRECTIONS = [
  'North',
  'North-East',
  'East',
  'South-East',
  'South',
  'South-West',
  'West',
  'North-West',
];

/**
 * Converts wind bearing degrees (0-360) into a readable compass direction.
 * @param {number} degrees - Wind direction in degrees.
 * @returns {string}
 */
function degreesToCompass(degrees) {
  if (!Number.isFinite(degrees)) return 'Variable';
  const index = Math.round(((degrees % 360) / 45)) % 8;
  return COMPASS_DIRECTIONS[index];
}

/**
 * Matches a user-supplied district name or ID against Telangana and Andhra Pradesh districts.
 * Never guesses or invents an unrelated district; returns null if unmatched.
 * @param {string} districtInput - Spoken or selected district name.
 * @returns {object|null} District record or null.
 */
export function findDistrict(districtInput) {
  if (!districtInput || typeof districtInput !== 'string') return null;
  const normalized = districtInput.trim().toLowerCase();
  if (!normalized) return null;

  return (
    districtsData.find((d) => {
      if (d.id === normalized) return true;
      if (d.name.en.toLowerCase() === normalized) return true;
      if (d.name.te === districtInput.trim() || d.name.hi === districtInput.trim()) return true;
      return d.aliases.some((alias) => normalized.includes(alias.toLowerCase()));
    }) || null
  );
}

/**
 * Returns the full list of supported districts for frontend pickers or validation.
 */
export function listDistricts() {
  return districtsData;
}

/**
 * Builds localized short forecasts from live Open-Meteo metrics.
 */
function buildLiveForecastText(rainChance, recentRainMm, tempC) {
  const rainLikely = rainChance >= 50 || recentRainMm >= 5;
  return {
    en: rainLikely
      ? `Temperature is ${tempC}°C with ${rainChance}% chance of rain ahead.`
      : `Temperature is ${tempC}°C with mostly dry conditions (${rainChance}% rain chance).`,
    te: rainLikely
      ? `ఉష్ణోగ్రత ${tempC}°C గా ఉంది. రాబోయే రోజులో వర్షం పడే అవకాశం ${rainChance}% ఉంది.`
      : `ఉష్ణోగ్రత ${tempC}°C గా ఉండి వాతావరణం ప్రధానంగా పొడిగా ఉంది.`,
    hi: rainLikely
      ? `तापमान ${tempC}°C है और आगे बारिश की संभावना ${rainChance}% है।`
      : `तापमान ${tempC}°C है और मौसम मुख्य रूप से सूखा रहने की संभावना है।`,
  };
}

/**
 * Fetches live weather from Open-Meteo (free, no API key required) for the district coordinates.
 * @param {object} district - Matched district object with lat/lon.
 * @returns {Promise<object>} Normalized live weather object.
 */
async function fetchOpenMeteoWeather(district) {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${district.lat}&longitude=${district.lon}` +
    `&current=temperature_2m,relative_humidity_2m,rain,wind_speed_10m,wind_direction_10m` +
    `&daily=precipitation_sum,precipitation_probability_max&past_days=1&forecast_days=2&timezone=Asia%2FKolkata`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`Open-Meteo HTTP ${response.status}`);
    }
    const data = await response.json();
    const current = data.current || {};
    const daily = data.daily || {};

    const tempC = Math.round(current.temperature_2m ?? 29);
    const humidityPercent = Math.round(current.relative_humidity_2m ?? 70);
    const recentRainfallMm = Math.round(((daily.precipitation_sum?.[0] ?? current.rain ?? 0)) * 10) / 10;
    const upcomingRainMm = Math.round((daily.precipitation_sum?.[1] ?? 0) * 10) / 10;
    const upcomingRainChance = Math.round(daily.precipitation_probability_max?.[1] ?? 20);
    const windSpeedKmh = Math.round(current.wind_speed_10m ?? 10);
    const windDirection = degreesToCompass(current.wind_direction_10m);

    return {
      districtId: district.id,
      districtName: district.name,
      state: district.state,
      temperatureC: tempC,
      humidityPercent,
      recentRainfallMm,
      windSpeedKmh,
      windDirection,
      upcomingRainChance,
      upcomingRainMm,
      shortForecast: buildLiveForecastText(upcomingRainChance, recentRainfallMm, tempC),
      source: 'Open-Meteo Live Weather API',
      timestamp: new Date().toISOString(),
      isSimulated: false,
      dataType: 'LIVE',
    };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Builds clearly labelled simulated weather for a matched district.
 */
function getSimulatedWeather(district, fallbackNote = null) {
  const profile = mockWeatherData.overrides[district.id] || mockWeatherData.default;
  return {
    districtId: district.id,
    districtName: district.name,
    state: district.state,
    temperatureC: profile.temperatureC,
    humidityPercent: profile.humidityPercent,
    recentRainfallMm: profile.recentRainfallMm,
    windSpeedKmh: profile.windSpeedKmh,
    windDirection: profile.windDirection,
    upcomingRainChance: profile.upcomingRainChance,
    upcomingRainMm: profile.upcomingRainMm,
    shortForecast: profile.shortForecast,
    source: 'DEMO DATA, SIMULATED',
    note: fallbackNote,
    timestamp: new Date().toISOString(),
    isSimulated: true,
    dataType: 'SIMULATED (DEMO)',
  };
}

/**
 * Returns weather for the requested district.
 * Uses Open-Meteo when DEMO_MODE is false; otherwise returns clearly labelled simulated data.
 * @param {string} districtInput - District name or id.
 * @returns {Promise<{found: boolean, weather?: object, message?: string}>}
 */
export async function getWeatherForDistrict(districtInput) {
  const district = findDistrict(districtInput);
  if (!district) {
    return {
      found: false,
      message: 'District could not be recognized. Please choose or speak a Telangana or Andhra Pradesh district.',
    };
  }

  const demoMode = String(process.env.DEMO_MODE || 'true').toLowerCase() === 'true';
  if (demoMode) {
    logInfo('weatherService', `Serving simulated weather for ${district.name.en} (DEMO_MODE=true)`);
    return { found: true, weather: getSimulatedWeather(district) };
  }

  try {
    const liveWeather = await fetchOpenMeteoWeather(district);
    logInfo('weatherService', `Fetched live Open-Meteo weather for ${district.name.en}`);
    return { found: true, weather: liveWeather };
  } catch (err) {
    logError('weatherService', `Open-Meteo unavailable for ${district.name.en}, falling back to simulated`, err);
    return {
      found: true,
      weather: getSimulatedWeather(district, 'Live weather service unavailable; showing simulated demo data.'),
    };
  }
}
