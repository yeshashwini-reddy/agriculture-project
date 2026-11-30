// Purpose: Picture-based symptom selector paired with VisualCropPicker when speech fails or is unsupported.
import React, { useState } from 'react';
import {
  AlertTriangle,
  Waves,
  Bug,
  DropletOff,
  Sparkles,
  Check,
} from 'lucide-react';
import { VisualCropPicker } from './VisualCropPicker.jsx';

const SYMPTOMS_BY_CROP = {
  tomato: [
    { key: 'yellow_spots', icon: AlertTriangle },
    { key: 'leaf_curl', icon: Sparkles },
    { key: 'wilting', icon: DropletOff },
  ],
  rice: [
    { key: 'brown_spots', icon: AlertTriangle },
    { key: 'yellowing_leaves', icon: Sparkles },
    { key: 'waterlogging', icon: Waves },
  ],
  cotton: [
    { key: 'reddening_curling', icon: AlertTriangle },
    { key: 'boll_damage', icon: Bug },
    { key: 'wilting', icon: DropletOff },
  ],
  pulses: [
    { key: 'pod_borer', icon: Bug },
    { key: 'yellow_mosaic', icon: AlertTriangle },
    { key: 'wilting', icon: DropletOff },
  ],
};

/**
 * Combined zero-typing visual crop + symptom picker.
 */
export function VisualSymptomPicker({ t, onConfirmSelection }) {
  const [selectedCrop, setSelectedCrop] = useState('tomato');
  const [selectedSymptom, setSelectedSymptom] = useState('yellow_spots');

  const symptomOptions = SYMPTOMS_BY_CROP[selectedCrop] || SYMPTOMS_BY_CROP.tomato;

  const handleCropChange = (cropKey) => {
    setSelectedCrop(cropKey);
    const firstSymptom = SYMPTOMS_BY_CROP[cropKey]?.[0]?.key || 'yellow_spots';
    setSelectedSymptom(firstSymptom);
  };

  return (
    <section
      aria-label={t.sections.pickersHeading}
      className="bg-white rounded-2xl border-2 border-agri-600 shadow-sm p-4 sm:p-5 space-y-4"
    >
      <h2 className="text-lg font-bold text-agri-900">{t.sections.pickersHeading}</h2>

      <VisualCropPicker
        selectedCrop={selectedCrop}
        t={t}
        onSelectCrop={handleCropChange}
      />

      <div className="space-y-2.5">
        <h3 className="text-base font-bold text-agri-900">{t.pickers.selectSymptom}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {symptomOptions.map((item) => {
            const Icon = item.icon;
            const active = selectedSymptom === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setSelectedSymptom(item.key)}
                aria-pressed={active}
                className={`touch-target min-h-[60px] flex items-center gap-2.5 p-3 rounded-xl border-2 text-left transition-colors ${
                  active
                    ? 'bg-agri-700 border-agri-800 text-white'
                    : 'bg-cream-50 border-cream-300 text-agri-900 hover:bg-agri-50'
                }`}
              >
                <Icon className="w-6 h-6 shrink-0" aria-hidden="true" />
                <span className="text-base font-semibold leading-snug">
                  {t.symptoms[item.key]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        onClick={() => onConfirmSelection(selectedCrop, selectedSymptom)}
        className="touch-target w-full min-h-[54px] inline-flex items-center justify-center gap-2 rounded-xl bg-agri-700 hover:bg-agri-600 text-white font-bold text-lg shadow-sm transition-colors"
      >
        <Check className="w-6 h-6 shrink-0" aria-hidden="true" />
        <span>{t.pickers.submitSelection}</span>
      </button>
    </section>
  );
}
