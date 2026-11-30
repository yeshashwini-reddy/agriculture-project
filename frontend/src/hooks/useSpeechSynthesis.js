// Purpose: Custom React hook wrapping browser SpeechSynthesis with <=25-word chunked turns and missing-voice detection.
import { useState, useEffect, useCallback, useRef } from 'react';
import { LANGUAGES } from '../i18n/languageConfig.js';
import { splitIntoShortTurns } from '../utils/helpers.js';

/**
 * Speaks formal agricultural guidance in short <=25-word turns with pauses,
 * and reports whether a native voice is available for the selected language.
 */
export function useSpeechSynthesis(language) {
  const isSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voices, setVoices] = useState([]);
  const [missingVoice, setMissingVoice] = useState(false);
  const cancelFlagRef = useRef(false);
  const pauseTimerRef = useRef(null);

  useEffect(() => {
    if (!isSupported) return undefined;

    const loadVoices = () => {
      const available = window.speechSynthesis.getVoices() || [];
      setVoices(available);
    };

    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
    };
  }, [isSupported]);

  useEffect(() => {
    if (!isSupported || voices.length === 0) {
      setMissingVoice(false);
      return;
    }
    const targetPrefix = language === 'te' ? 'te' : language === 'hi' ? 'hi' : 'en';
    const match = voices.some((v) => v.lang.toLowerCase().startsWith(targetPrefix));
    setMissingVoice(!match);
  }, [isSupported, language, voices]);

  const stop = useCallback(() => {
    cancelFlagRef.current = true;
    if (pauseTimerRef.current) {
      clearTimeout(pauseTimerRef.current);
      pauseTimerRef.current = null;
    }
    if (isSupported) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, [isSupported]);

  /**
   * Speaks text chunk-by-chunk (each <=24 words) with a short calm pause between turns.
   * Returns a Promise that resolves when all turns finish or are stopped.
   */
  const speak = useCallback(
    (text, overrideLang = null) =>
      new Promise((resolve) => {
        if (!text || !isSupported) {
          resolve();
          return;
        }

        const activeLang = overrideLang || language;
        const targetLocale = LANGUAGES[activeLang]?.speechLocale || 'en-IN';
        const targetPrefix = targetLocale.split('-')[0];

        stop();
        cancelFlagRef.current = false;

        const chunks = splitIntoShortTurns(text);
        if (chunks.length === 0) {
          resolve();
          return;
        }

        const availableVoices = window.speechSynthesis.getVoices() || voices;
        const preferredVoice =
          availableVoices.find((v) => v.lang.toLowerCase() === targetLocale.toLowerCase()) ||
          availableVoices.find((v) => v.lang.toLowerCase().startsWith(targetPrefix)) ||
          null;

        let index = 0;

        const speakNext = () => {
          if (cancelFlagRef.current || index >= chunks.length) {
            setIsSpeaking(false);
            resolve();
            return;
          }

          const utterance = new SpeechSynthesisUtterance(chunks[index]);
          utterance.lang = targetLocale;
          utterance.rate = 0.94;
          utterance.pitch = 1.0;
          if (preferredVoice) {
            utterance.voice = preferredVoice;
          }

          utterance.onstart = () => setIsSpeaking(true);
          utterance.onend = () => {
            index += 1;
            if (cancelFlagRef.current || index >= chunks.length) {
              setIsSpeaking(false);
              resolve();
              return;
            }
            pauseTimerRef.current = setTimeout(speakNext, 260);
          };
          utterance.onerror = () => {
            setIsSpeaking(false);
            resolve();
          };

          window.speechSynthesis.speak(utterance);
        };

        setIsSpeaking(true);
        speakNext();
      }),
    [isSupported, language, stop, voices]
  );

  useEffect(() => () => stop(), [stop]);

  return {
    isSupported,
    isSpeaking,
    missingVoice,
    speak,
    stop,
  };
}
