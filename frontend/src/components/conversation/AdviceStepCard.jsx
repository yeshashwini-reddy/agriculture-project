// Purpose: Renders up to three short cautious agricultural advice steps with icons and honest source citations.
import React from 'react';
import {
  Leaf,
  CloudRain,
  Phone,
  Eye,
  Shield,
  Droplets,
  Waves,
  Sprout,
  Layers,
} from 'lucide-react';

const ICON_MAP = {
  leaf: Leaf,
  'cloud-rain': CloudRain,
  phone: Phone,
  eye: Eye,
  shield: Shield,
  droplets: Droplets,
  waves: Waves,
  sprout: Sprout,
  layers: Layers,
};

/**
 * Displays maximum 3 safe preventive next steps alongside cautious uncertainty framing and source info.
 */
export function AdviceStepCard({
  steps,
  possibleCause,
  source,
  dataType,
  t,
}) {
  if (!steps || steps.length === 0) return null;

  return (
    <section
      aria-label={t.sections.adviceHeading}
      className="bg-white rounded-2xl border border-agri-200 shadow-sm p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-bold text-agri-900">{t.sections.adviceHeading}</h2>
        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-agri-100 text-agri-900 border border-agri-200">
          {dataType === 'OFFLINE KNOWLEDGE' ? t.badges.offlineKnowledge : t.badges.seededKnowledge}
        </span>
      </div>

      {possibleCause && (
        <p className="text-base sm:text-lg text-agri-800 bg-cream-100 rounded-xl px-3.5 py-2.5 border border-cream-300">
          {possibleCause}
        </p>
      )}

      <ol className="space-y-3">
        {steps.slice(0, 3).map((step, index) => {
          const IconComponent = ICON_MAP[step.icon] || Leaf;
          return (
            <li
              key={index}
              className="flex items-start gap-3.5 bg-agri-50/70 rounded-xl p-3.5 border border-agri-200"
            >
              <div className="w-11 h-11 rounded-xl bg-agri-700 text-white flex items-center justify-center shrink-0">
                <IconComponent className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <span className="text-xs font-bold uppercase tracking-wider text-agri-700">
                  {index + 1} / 3
                </span>
                <p className="text-lg font-medium text-agri-900 leading-snug">{step.text}</p>
              </div>
            </li>
          );
        })}
      </ol>

      {source && (
        <p className="text-xs sm:text-sm text-agri-800/80 border-t border-cream-200 pt-2.5">
          {t.weather.sourceLabel}: {source}
        </p>
      )}
    </section>
  );
}
