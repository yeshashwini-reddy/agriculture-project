// Purpose: React context storing active conversation session state, persistence, and reset controls.
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { CONVERSATION_STATES } from '../utils/constants.js';
import {
  saveSessionToCache,
  loadSessionFromCache,
  clearSessionCache,
} from '../offline/offlineCache.js';

const SessionContext = createContext(null);

const INITIAL_SESSION = {
  language: 'en',
  languageChosen: false,
  audioUnlocked: false,
  currentState: CONVERSATION_STATES.LANGUAGE_SELECT,
  crop: null,
  symptoms: [],
  growthStage: null,
  district: '',
  districtName: null,
  confirmedProblem: false,
  weather: null,
  mandi: null,
  knowledgeEntry: null,
  adviceSteps: [],
  possibleCause: '',
  adviceSource: '',
  adviceTimestamp: '',
  adviceDataType: '',
  confidence: null,
  isLowConfidence: false,
  noiseRetries: 0,
  showVisualPickers: false,
  showCamera: false,
  capturedPhotoUrl: null,
  photoDemoNotice: '',
  lastSpokenText: '',
  lastTranscript: '',
  history: [],
  demoScenarioActive: false,
};

/**
 * Provides session context across the Farmer Advisor application and persists state for offline recovery.
 */
export function SessionProvider({ children }) {
  const [session, setSession] = useState(() => {
    const cached = loadSessionFromCache();
    if (cached && typeof cached === 'object') {
      return {
        ...INITIAL_SESSION,
        ...cached,
        // Never restore transient audio/listening lock after reload
        audioUnlocked: false,
        demoScenarioActive: false,
      };
    }
    return INITIAL_SESSION;
  });

  useEffect(() => {
    saveSessionToCache(session);
  }, [session]);

  const updateSession = useCallback((patch) => {
    setSession((prev) => ({
      ...prev,
      ...(typeof patch === 'function' ? patch(prev) : patch),
    }));
  }, []);

  const appendHistory = useCallback((role, text, meta = {}) => {
    if (!text) return;
    setSession((prev) => ({
      ...prev,
      history: [
        ...prev.history,
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          role,
          text,
          timestamp: new Date().toISOString(),
          ...meta,
        },
      ],
    }));
  }, []);

  /**
   * Starts a fresh crop/question flow while preserving selected language and audio unlock.
   */
  const startNewConversation = useCallback(() => {
    setSession((prev) => ({
      ...INITIAL_SESSION,
      language: prev.language,
      languageChosen: prev.languageChosen,
      audioUnlocked: prev.audioUnlocked,
      currentState: prev.languageChosen
        ? CONVERSATION_STATES.ASK_PROBLEM
        : CONVERSATION_STATES.LANGUAGE_SELECT,
    }));
  }, []);

  /**
   * Completely clears session state and localStorage cache back to language selection.
   */
  const clearAllSession = useCallback(() => {
    clearSessionCache();
    setSession(INITIAL_SESSION);
  }, []);

  return (
    <SessionContext.Provider
      value={{
        session,
        updateSession,
        appendHistory,
        startNewConversation,
        clearAllSession,
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}

/**
 * Hook for accessing Farmer Advisor session context.
 */
export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) {
    throw new Error('useSession must be used inside a SessionProvider.');
  }
  return ctx;
}
