// Purpose: Picture-based crop selector for noise fallback or browsers without voice input (zero typing required).
import React from 'react';
import { Apple, Wheat, Flower2, Bean } from 'lucide-react';

const CROP_OPTIONS = [
  { key: 'tomato', icon: Apple, color: 'bg-red-50 border-red-300 text-red-900' },
  { key: 'rice', icon: Wheat, color: 'bg-amber-50 border-amber-300 text-amber-900' },
  { key: 'cotton', icon: Flower2, color: 'bg-sky-50 border-sky-300 text-sky-900' },
  { key: 'pulses', icon: Bean, color: 'bg-emerald-50 border-emerald-300 text-emerald-900' },
];

/**
 * Large tap-friendly crop cards with icons and localized names.
 */
export function VisualCropPicker({ selectedCrop, t, onSelectCrop }) {
  return (
    <div className="space-y-2.5">
      <h3 className="text-base font-bold text-agri-900">{t.pickers.selectCrop}</h3>
      <div className="grid grid-cols-2 gap-3">
        {CROP_OPTIONS.map((crop) => {
          const Icon = crop.icon;
          const active = selectedCrop === crop.key;
          return (
            <button
              key={crop.key}
              type="button"
              onClick={() => onSelectCrop(crop.key)}
              aria-pressed={active}
              className={`touch-target min-h-[72px] flex items-center gap-3 p-3.5 rounded-2xl border-2 text-left transition-all ${
                active
                  ? 'bg-agri-700 border-agri-800 text-white shadow-md'
                  : `${crop.color} hover:brightness-95`
              }`}
            >
              <Icon className="w-8 h-8 shrink-0" aria-hidden="true" />
              <span className="text-lg font-bold leading-tight">{t.crops[crop.key]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
