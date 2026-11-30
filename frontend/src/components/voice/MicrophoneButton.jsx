// Purpose: Prominent central microphone button adapting visually to idle, listening, processing, and speaking states.
import React from 'react';
import { Mic, MicOff, Square } from 'lucide-react';
import { CONVERSATION_STATES } from '../../utils/constants.js';
import { ListeningIndicator } from './ListeningIndicator.jsx';
import { ProcessingIndicator } from './ProcessingIndicator.jsx';
import { SpeakingWaveform } from './SpeakingWaveform.jsx';

/**
 * Large accessible central voice button — primary interaction point for the farmer.
 */
export function MicrophoneButton({
  isListening,
  isSpeaking,
  currentState,
  isSupported,
  t,
  onToggle,
}) {
  const isProcessing = currentState === CONVERSATION_STATES.PROCESSING;

  return (
    <div className="flex flex-col items-center justify-center gap-4 py-2">
      <div className="relative flex items-center justify-center">
        {isListening && (
          <span
            aria-hidden="true"
            className="absolute w-36 h-36 rounded-full bg-agri-500/25 animate-pulse-ring"
          />
        )}
        <button
          type="button"
          onClick={onToggle}
          disabled={!isSupported || isProcessing}
          aria-label={isListening ? t.voice.micListening : t.voice.micIdle}
          aria-pressed={isListening}
          className={`relative z-10 w-32 h-32 rounded-full flex flex-col items-center justify-center gap-1.5 shadow-lg border-4 transition-transform active:scale-95 disabled:opacity-60 ${
            isListening
              ? 'bg-emerald-600 border-emerald-200 text-white'
              : isProcessing
                ? 'bg-amber-600 border-amber-200 text-white'
                : 'bg-agri-700 hover:bg-agri-600 border-agri-200 text-white'
          }`}
        >
          {!isSupported ? (
            <MicOff className="w-12 h-12" aria-hidden="true" />
          ) : isListening ? (
            <Square className="w-10 h-10 fill-current" aria-hidden="true" />
          ) : (
            <Mic className="w-12 h-12" aria-hidden="true" />
          )}
        </button>
      </div>

      <div className="min-h-[32px] flex items-center justify-center text-center">
        {isListening ? (
          <ListeningIndicator t={t} />
        ) : isProcessing ? (
          <ProcessingIndicator t={t} />
        ) : isSpeaking ? (
          <SpeakingWaveform t={t} />
        ) : (
          <span className="text-lg font-bold text-agri-900">
            {isSupported ? t.voice.micIdle : t.voice.micUnsupported}
          </span>
        )}
      </div>
    </div>
  );
}
