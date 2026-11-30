// Purpose: Large accessible Repeat and Stop Speaking controls for audio playback.
import React from 'react';
import { RotateCw, VolumeX } from 'lucide-react';

/**
 * Lets the farmer replay the assistant's last spoken guidance or stop audio immediately.
 */
export function RepeatButton({ isSpeaking, hasSpokenText, t, onRepeat, onStop }) {
  return (
    <div className="flex flex-wrap items-center gap-2.5 pt-1">
      <button
        type="button"
        onClick={onRepeat}
        disabled={!hasSpokenText}
        className="touch-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-agri-700 hover:bg-agri-600 disabled:opacity-50 text-white font-semibold text-base transition-colors"
      >
        <RotateCw className="w-5 h-5 shrink-0" aria-hidden="true" />
        <span>{t.voice.repeatButton}</span>
      </button>

      {isSpeaking && (
        <button
          type="button"
          onClick={onStop}
          className="touch-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-700 hover:bg-red-800 text-white font-semibold text-base transition-colors"
        >
          <VolumeX className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>{t.voice.stopSpeakingButton}</span>
        </button>
      )}
    </div>
  );
}
