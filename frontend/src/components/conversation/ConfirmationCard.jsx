// Purpose: Displays large YES and NO touch buttons for confirming crop/symptoms and advice permission.
import React from 'react';
import { Check, X } from 'lucide-react';

/**
 * Accessible confirmation buttons used before retrieving crop advice or speaking recommendations.
 */
export function ConfirmationCard({ promptText, t, onYes, onNo }) {
  return (
    <div className="bg-white rounded-2xl border-2 border-agri-600 shadow-sm p-4 sm:p-5 space-y-4">
      <p className="text-xl font-bold text-agri-900">{promptText}</p>
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onYes}
          className="touch-target min-h-[56px] flex items-center justify-center gap-2 rounded-xl bg-agri-700 hover:bg-agri-600 text-white text-xl font-bold shadow-sm transition-colors"
        >
          <Check className="w-6 h-6 shrink-0" aria-hidden="true" />
          <span>{t.buttons.yes}</span>
        </button>
        <button
          type="button"
          onClick={onNo}
          className="touch-target min-h-[56px] flex items-center justify-center gap-2 rounded-xl bg-cream-100 hover:bg-red-50 border-2 border-red-600 text-red-800 text-xl font-bold transition-colors"
        >
          <X className="w-6 h-6 shrink-0" aria-hidden="true" />
          <span>{t.buttons.no}</span>
        </button>
      </div>
    </div>
  );
}
