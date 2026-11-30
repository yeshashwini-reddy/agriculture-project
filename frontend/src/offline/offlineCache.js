// Purpose: Caches active session state in localStorage and serves verified offline fallback answers when disconnected.
import offlineKnowledge from './offlineKnowledge.json';

const SESSION_STORAGE_KEY = 'farmer_advisor_session_v1';

/**
 * Saves active session context safely to localStorage so connection drops do not lose progress.
 * @param {object} sessionSnapshot - Current session state.
 */
export function saveSessionToCache(sessionSnapshot) {
  try {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessionSnapshot));
  } catch {
    // Ignore storage quota or private-browsing errors cleanly.
  }
}

/**
 * Restores saved session context from localStorage if present.
 * @returns {object|null}
 */
export function loadSessionFromCache() {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/**
 * Clears cached session state on Reset or Clear Session.
 */
export function clearSessionCache() {
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Ignore cleanly.
  }
}

/**
 * Looks up basic cached guidance when the device is offline.
 * Explicitly tags the response with OFFLINE KNOWLEDGE and never mimics live API output.
 * @param {{crop: string|null, symptom: string|null, language: string}} params
 * @returns {object|null}
 */
export function getOfflineFallbackAdvice({ crop, symptom, language = 'en' }) {
  const lang = ['en', 'te', 'hi'].includes(language) ? language : 'en';
  if (!crop) return null;

  const exact = offlineKnowledge.find(
    (entry) => entry.crop === crop && (!symptom || entry.symptom === symptom)
  );
  const byCrop = exact || offlineKnowledge.find((entry) => entry.crop === crop);
  if (!byCrop) return null;

  return {
    spokenText: byCrop.explanations[lang] || byCrop.explanations.en,
    displayText: byCrop.explanations[lang] || byCrop.explanations.en,
    steps: (byCrop.steps[lang] || byCrop.steps.en).map((text) => ({
      icon: 'leaf',
      text,
    })),
    source: 'Local Offline Crop Cache (Seeded Prototype)',
    timestamp: new Date().toISOString(),
    isSimulated: false,
    isOfflineKnowledge: true,
    dataType: 'OFFLINE KNOWLEDGE',
  };
}
