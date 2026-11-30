// Purpose: Displays the calming green pulsing listening indicator when the microphone is active.
import React from 'react';

/**
 * Lightweight CSS-transform listening animation and label.
 */
export function ListeningIndicator({ t }) {
  return (
    <div className="flex items-center justify-center gap-2 text-agri-700 font-semibold text-lg" role="status">
      <span className="relative flex h-4 w-4">
        <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-agri-500 opacity-75" />
        <span className="relative inline-flex rounded-full h-4 w-4 bg-agri-600" />
      </span>
      <span>{t.voice.micListening}</span>
    </div>
  );
}
