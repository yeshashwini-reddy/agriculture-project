// Purpose: Custom React hook wrapping browser Web Speech API SpeechRecognition with silence timeout and fallback flags.
// Note: Most browsers do not reliably expose genuine acoustic confidence scores (often returning 0 or undefined),
// so this hook explicitly does NOT claim to measure SpeechRecognition confidence.
import { useState, useRef, useCallback, useEffect } from 'react';
import { LANGUAGES } from '../i18n/languageConfig.js';
import { SILENCE_TIMEOUT_MS } from '../utils/constants.js';

/**
 * Provides voice-to-text capture in te-IN, hi-IN, or en-IN with graceful fallback detection.
 */
export function useSpeechRecognition({ language, onFinalResult, onSilenceOrError }) {
  const SpeechRecognitionClass =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition || null
      : null;

  const isSupported = Boolean(SpeechRecognitionClass);
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');

  const recognitionRef = useRef(null);
  const silenceTimerRef = useRef(null);
  const hasReceivedResultRef = useRef(false);

  const clearSilenceTimer = useCallback(() => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
  }, []);

  const stopListening = useCallback(() => {
    clearSilenceTimer();
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors if already stopped
      }
    }
    setIsListening(false);
  }, [clearSilenceTimer]);

  const startListening = useCallback(() => {
    if (!SpeechRecognitionClass) {
      onSilenceOrError?.('unsupported');
      return;
    }

    stopListening();
    hasReceivedResultRef.current = false;
    setInterimTranscript('');

    const recognition = new SpeechRecognitionClass();
    const locale = LANGUAGES[language]?.speechLocale || 'en-IN';
    recognition.lang = locale;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognition.continuous = false;

    recognition.onstart = () => {
      setIsListening(true);
      clearSilenceTimer();
      silenceTimerRef.current = setTimeout(() => {
        if (!hasReceivedResultRef.current) {
          stopListening();
          onSilenceOrError?.('silence_timeout');
        }
      }, SILENCE_TIMEOUT_MS);
    };

    recognition.onresult = (event) => {
      clearSilenceTimer();
      let combinedInterim = '';
      let finalText = '';

      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        const text = result[0]?.transcript || '';
        if (result.isFinal) {
          finalText += `${text} `;
        } else {
          combinedInterim += text;
        }
      }

      if (combinedInterim) {
        setInterimTranscript(combinedInterim.trim());
      }

      const cleanedFinal = finalText.trim();
      if (cleanedFinal) {
        hasReceivedResultRef.current = true;
        setInterimTranscript(cleanedFinal);
        setIsListening(false);
        onFinalResult?.(cleanedFinal);
      }
    };

    recognition.onerror = (event) => {
      clearSilenceTimer();
      setIsListening(false);
      if (!hasReceivedResultRef.current) {
        onSilenceOrError?.(event.error || 'recognition_error');
      }
    };

    recognition.onend = () => {
      clearSilenceTimer();
      setIsListening(false);
      if (!hasReceivedResultRef.current) {
        onSilenceOrError?.('no_speech');
      }
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      setIsListening(false);
      onSilenceOrError?.('start_failed');
    }
  }, [
    SpeechRecognitionClass,
    clearSilenceTimer,
    language,
    onFinalResult,
    onSilenceOrError,
    stopListening,
  ]);

  useEffect(() => () => stopListening(), [stopListening]);

  return {
    isSupported,
    isListening,
    interimTranscript,
    startListening,
    stopListening,
  };
}
