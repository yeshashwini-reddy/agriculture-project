// Purpose: Maps supported languages (Telugu, Hindi, English) to speech locale tags and translation dictionaries.
import en from './en.json';
import hi from './hi.json';
import te from './te.json';

export const LANGUAGES = {
  te: {
    code: 'te',
    speechLocale: 'te-IN',
    nativeLabel: 'తెలుగు',
    englishName: 'Telugu',
  },
  hi: {
    code: 'hi',
    speechLocale: 'hi-IN',
    nativeLabel: 'हिन्दी',
    englishName: 'Hindi',
  },
  en: {
    code: 'en',
    speechLocale: 'en-IN',
    nativeLabel: 'English',
    englishName: 'English',
  },
};

export const TRANSLATIONS = { en, hi, te };

/**
 * Returns the translation dictionary for a given language code.
 * @param {string} lang - 'en' | 'te' | 'hi'
 */
export function getTranslations(lang) {
  return TRANSLATIONS[lang] || TRANSLATIONS.en;
}
