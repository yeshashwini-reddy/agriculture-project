// Purpose: Displays district weather conditions with explicit LIVE or SIMULATED (DEMO) source and timestamp labels.
import React from 'react';
import { CloudRain, Thermometer, Droplets, Wind } from 'lucide-react';
import { formatTimestamp } from '../../utils/helpers.js';
import { LANGUAGES } from '../../i18n/languageConfig.js';

/**
 * Weather information card shown when district weather is checked.
 */
export function WeatherCard({ weather, language, t }) {
  if (!weather) return null;

  const districtLabel = weather.districtName?.[language] || weather.districtName?.en || weather.districtId;
  const forecastText = weather.shortForecast?.[language] || weather.shortForecast?.en;
  const badgeClass = weather.isSimulated
    ? 'bg-amber-100 text-amber-900 border-amber-400'
    : 'bg-emerald-100 text-emerald-900 border-emerald-400';

  return (
    <section
      aria-label={t.sections.weatherHeading}
      className="bg-white rounded-2xl border border-cream-300 shadow-sm p-4 sm:p-5 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-agri-900">{t.sections.weatherHeading}</h2>
          <p className="text-base font-semibold text-agri-700">{districtLabel}</p>
        </div>
        <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${badgeClass}`}>
          {weather.isSimulated ? t.badges.simulated : t.badges.live}
        </span>
      </div>

      {forecastText && (
        <p className="text-base text-agri-900 bg-cream-100 rounded-xl px-3.5 py-2.5">
          {forecastText}
        </p>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-sm">
        <div className="rounded-xl bg-agri-50 p-3 border border-agri-100">
          <div className="flex items-center gap-1.5 text-agri-700 font-semibold">
            <Thermometer className="w-4 h-4" aria-hidden="true" />
            <span>{t.weather.temperature}</span>
          </div>
          <p className="text-lg font-bold text-agri-900 mt-0.5">{weather.temperatureC}°C</p>
        </div>

        <div className="rounded-xl bg-agri-50 p-3 border border-agri-100">
          <div className="flex items-center gap-1.5 text-agri-700 font-semibold">
            <Droplets className="w-4 h-4" aria-hidden="true" />
            <span>{t.weather.humidity}</span>
          </div>
          <p className="text-lg font-bold text-agri-900 mt-0.5">{weather.humidityPercent}%</p>
        </div>

        <div className="rounded-xl bg-agri-50 p-3 border border-agri-100">
          <div className="flex items-center gap-1.5 text-agri-700 font-semibold">
            <CloudRain className="w-4 h-4" aria-hidden="true" />
            <span>{t.weather.recentRain}</span>
          </div>
          <p className="text-lg font-bold text-agri-900 mt-0.5">
            {weather.recentRainfallMm} mm ({weather.upcomingRainChance}%)
          </p>
        </div>

        <div className="rounded-xl bg-agri-50 p-3 border border-agri-100">
          <div className="flex items-center gap-1.5 text-agri-700 font-semibold">
            <Wind className="w-4 h-4" aria-hidden="true" />
            <span>{t.weather.wind}</span>
          </div>
          <p className="text-lg font-bold text-agri-900 mt-0.5">
            {weather.windSpeedKmh} km/h {weather.windDirection}
          </p>
        </div>
      </div>

      <div className="text-xs text-agri-800/80 flex flex-wrap justify-between gap-2 border-t border-cream-200 pt-2">
        <span>
          {t.weather.sourceLabel}: {weather.source}
        </span>
        <span>
          {t.weather.updatedLabel}: {formatTimestamp(weather.timestamp, LANGUAGES[language]?.speechLocale)}
        </span>
      </div>
    </section>
  );
}
