// Purpose: Displays the farmer's live interim or confirmed spoken transcript in large high-contrast text.
import React from 'react';
import { MessageSquareQuote } from 'lucide-react';

/**
 * Large transcript display card so farmers see exactly what the assistant heard.
 */
export function Transcript({ interimTranscript, lastTranscript, t }) {
  const activeText = interimTranscript || lastTranscript;

  return (
    <section
      aria-label={t.voice.transcriptLabel}
      className="bg-white rounded-2xl border border-cream-300 shadow-sm p-4 sm:p-5"
    >
      <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-agri-700 mb-1.5">
        <MessageSquareQuote className="w-5 h-5 shrink-0" aria-hidden="true" />
        <span>{t.voice.transcriptLabel}</span>
      </div>
      <p className="text-xl sm:text-2xl font-semibold text-agri-900 leading-snug min-h-[36px]">
        {activeText || (
          <span className="text-agri-800/65 font-normal text-lg">
            {t.voice.noTranscriptYet}
          </span>
        )}
      </p>
    </section>
  );
}
