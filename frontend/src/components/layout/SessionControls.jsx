// Purpose: Provides New Conversation, Reset, and Clear Session controls with >=48px touch targets.
import React from 'react';
import { RotateCcw, PlusCircle, Trash2 } from 'lucide-react';

/**
 * Session management buttons so the farmer can start fresh or clear history easily.
 */
export function SessionControls({ t, onNewConversation, onResetSession, onClearSession }) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <button
        type="button"
        onClick={onNewConversation}
        className="touch-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border-2 border-agri-600 text-agri-800 hover:bg-agri-50 font-semibold text-base transition-colors"
      >
        <PlusCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
        <span>{t.buttons.newConversation}</span>
      </button>
      <button
        type="button"
        onClick={onResetSession}
        className="touch-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-agri-900 hover:bg-cream-200 font-semibold text-base transition-colors"
      >
        <RotateCcw className="w-5 h-5 shrink-0" aria-hidden="true" />
        <span>{t.buttons.resetSession}</span>
      </button>
      <button
        type="button"
        onClick={onClearSession}
        className="touch-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cream-50 border border-red-300 text-red-800 hover:bg-red-50 font-semibold text-base transition-colors"
      >
        <Trash2 className="w-5 h-5 shrink-0" aria-hidden="true" />
        <span>{t.buttons.clearHistory}</span>
      </button>
    </div>
  );
}
