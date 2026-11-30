// Purpose: Renders the assistant's current spoken/text response, missing-TTS-voice alert, and data provenance badge.
import React from 'react';
import { Volume2, Info } from 'lucide-react';

/**
 * Displays the assistant's message alongside audio controls and clear LIVE/SIMULATED/OFFLINE badges.
 */
export function AIResponseCard({
  lastSpokenText,
  dataType,
  missingVoice,
  t,
  children,
}) {
  const badgeClass =
    dataType === 'LIVE'
      ? 'bg-emerald-100 text-emerald-900 border-emerald-400'
      : dataType === 'OFFLINE KNOWLEDGE'
        ? 'bg-slate-100 text-slate-900 border-slate-400'
        : 'bg-amber-100 text-amber-900 border-amber-400';

  const badgeLabel =
    dataType === 'LIVE'
      ? t.badges.live
      : dataType === 'OFFLINE KNOWLEDGE'
        ? t.badges.offlineKnowledge
        : dataType
          ? t.badges.simulated
          : null;

  return (
    <section
      aria-live="polite"
      className="bg-agri-50 rounded-2xl border-2 border-agri-200 shadow-sm p-4 sm:p-5 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-agri-800 font-bold text-base">
          <Volume2 className="w-5 h-5 text-agri-700 shrink-0" aria-hidden="true" />
          <span>{t.app.title}</span>
        </div>
        {badgeLabel && (
          <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${badgeClass}`}>
            {badgeLabel}
          </span>
        )}
      </div>

      <p className="text-xl sm:text-2xl font-semibold text-agri-900 leading-relaxed">
        {lastSpokenText || t.language.prompt}
      </p>

      {missingVoice && (
        <div className="flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-300 px-3 py-2 text-sm text-amber-900">
          <Info className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{t.voice.ttsMissingVoice}</span>
        </div>
      )}

      {children}
    </section>
  );
}
