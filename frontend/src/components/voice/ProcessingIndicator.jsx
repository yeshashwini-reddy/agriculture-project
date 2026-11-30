// Purpose: Displays a lightweight pulsing ring indicator while the backend processes the farmer's input.
import React from 'react';
import { Loader2 } from 'lucide-react';

/**
 * Processing spinner and polite status message.
 */
export function ProcessingIndicator({ t }) {
  return (
    <div className="flex items-center justify-center gap-2.5 text-agri-800 font-semibold text-lg" role="status">
      <Loader2 className="w-6 h-6 animate-spin text-agri-600" aria-hidden="true" />
      <span>{t.voice.micProcessing}</span>
    </div>
  );
}
