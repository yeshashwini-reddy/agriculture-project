// Purpose: Pure helper utilities for splitting spoken text under 25 words and formatting timestamps safely.
import { MAX_SPOKEN_WORDS_PER_TURN } from './constants.js';

/**
 * Splits a response string into short speech chunks, each strictly under 25 words,
 * so Text-to-Speech stays calm, clear, and easy for farmers to follow.
 * @param {string} text - Input text to speak.
 * @param {number} [maxWords=24] - Word limit per chunk.
 * @returns {string[]} Array of short spoken turns.
 */
export function splitIntoShortTurns(text, maxWords = MAX_SPOKEN_WORDS_PER_TURN) {
  if (!text || typeof text !== 'string') return [];
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];

  // Split by sentence punctuation first (supports English, Devanagari danda, Telugu)
  const sentences = cleaned.split(/(?<=[.!?।])\s+/);
  const chunks = [];

  for (const sentence of sentences) {
    const words = sentence.trim().split(/\s+/).filter(Boolean);
    if (words.length <= maxWords) {
      if (words.length > 0) chunks.push(words.join(' '));
      continue;
    }
    for (let i = 0; i < words.length; i += maxWords) {
      chunks.push(words.slice(i, i + maxWords).join(' '));
    }
  }

  return chunks;
}

/**
 * Formats an ISO timestamp into a clean local date/time label.
 * @param {string} isoString - ISO date string.
 * @param {string} [locale='en-IN'] - BCP-47 locale tag.
 * @returns {string}
 */
export function formatTimestamp(isoString, locale = 'en-IN') {
  if (!isoString) return '';
  try {
    return new Date(isoString).toLocaleString(locale, {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return isoString;
  }
}
