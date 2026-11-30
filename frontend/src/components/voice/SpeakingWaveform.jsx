// Purpose: Displays a smooth CSS-only speaking waveform while Text-to-Speech audio is playing.
import React from 'react';

/**
 * Animated green audio bars using transform-only CSS animations for fast mobile performance.
 */
export function SpeakingWaveform({ t }) {
  const delays = ['0ms', '150ms', '300ms', '150ms', '0ms'];
  return (
    <div className="flex items-center justify-center gap-3 text-agri-700 font-semibold text-lg" role="status">
      <div className="flex items-center gap-1 h-7" aria-hidden="true">
        {delays.map((delay, idx) => (
          <span
            key={idx}
            style={{ animationDelay: delay }}
            className="w-1.5 h-6 rounded-full bg-agri-600 animate-wave-bar origin-center"
          />
        ))}
      </div>
      <span>{t.voice.micSpeaking}</span>
    </div>
  );
}
