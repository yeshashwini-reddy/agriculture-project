// Purpose: Renders the visible DEMO MODE badge and a one-tap Run Demo Scenario button for hackathon judges.
import React from 'react';
import { PlayCircle } from 'lucide-react';

/**
 * Displays a clear Demo Mode indicator and optional trigger button.
 */
export function DemoBadge({ backendMode, t, onRunDemo, isRunningDemo }) {
  if (backendMode !== 'demo') return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs sm:text-sm font-bold bg-amber-100 text-amber-900 border border-amber-400">
        {t.badges.demoMode}
      </span>
      {onRunDemo && (
        <button
          type="button"
          onClick={onRunDemo}
          disabled={isRunningDemo}
          className="touch-target inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white text-sm sm:text-base font-semibold shadow-sm transition-colors"
        >
          <PlayCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>{t.buttons.runDemoScenario}</span>
        </button>
      )}
    </div>
  );
}
