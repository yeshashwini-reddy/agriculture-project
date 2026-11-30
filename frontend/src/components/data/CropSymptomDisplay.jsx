// Purpose: Summarizes the currently extracted crop, symptoms, and district in clean readable pills.
import React from 'react';
import { Sprout, AlertCircle, MapPin } from 'lucide-react';

/**
 * Shows what the assistant has currently understood about the farmer's crop, symptom, and district.
 */
export function CropSymptomDisplay({ crop, symptoms, districtName, district, language, t }) {
  if (!crop && (!symptoms || symptoms.length === 0) && !district) return null;

  const districtText = districtName?.[language] || districtName?.en || district;

  return (
    <section
      aria-label={t.sections.detectedHeading}
      className="bg-white rounded-2xl border border-cream-300 px-4 py-3 flex flex-wrap items-center gap-2.5"
    >
      <span className="text-sm font-bold text-agri-800 mr-1">{t.sections.detectedHeading}:</span>

      {crop && (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-agri-100 text-agri-900 text-sm font-semibold">
          <Sprout className="w-4 h-4 text-agri-700" aria-hidden="true" />
          <span>
            {t.sections.cropLabel}: {t.crops[crop] || crop}
          </span>
        </span>
      )}

      {symptoms && symptoms.length > 0 && (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-sm font-semibold">
          <AlertCircle className="w-4 h-4 text-amber-700" aria-hidden="true" />
          <span>
            {t.sections.symptomLabel}: {symptoms.map((s) => t.symptoms[s] || s).join(', ')}
          </span>
        </span>
      )}

      {district && (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-100 text-sky-900 text-sm font-semibold">
          <MapPin className="w-4 h-4 text-sky-700" aria-hidden="true" />
          <span>
            {t.sections.districtLabel}: {districtText}
          </span>
        </span>
      )}
    </section>
  );
}
