// Purpose: Final safety filter applied to every outgoing response before reaching the farmer.
// Enforces zero pesticide dosages, zero brand names, cautious non-definitive wording, and expert referral.
import { logInfo } from '../utils/logger.js';

const BANNED_BRAND_NAMES = [
  'confidor',
  'regent',
  'coragen',
  'bavistin',
  'roundup',
  'monocrotophos',
  'chlorpyrifos',
  'imidacloprid',
  'mancozeb',
  'carbendazim',
  'fipronil',
  'paraquat',
  'glyphosate',
  'rogor',
  'thimet',
  'furadan',
  'dithane',
  'ridomil',
  'amistar',
];

const DOSAGE_PATTERN = /\b\d+(\.\d+)?\s*(ml|l|litre|liter|g|gm|gram|grams|kg|ppm|teaspoon|tsp|tbsp|cup)\b/i;

const DEFINITIVE_DIAGNOSIS_PATTERNS = [
  /\bthis is definitely\b/i,
  /\bconfirmed disease\b/i,
  /\b100%\s*(sure|certain|confirmed)\b/i,
  /\byou definitely have\b/i,
];

const SAFE_FALLBACKS = {
  en: {
    spokenText: 'I cannot safely confirm this treatment. Please contact the Kisan Call Centre or your local KVK.',
    steps: [
      {
        icon: 'phone',
        text: 'Please call the Kisan Call Centre at 1800-180-1551 for safe expert guidance.',
      },
    ],
  },
  te: {
    spokenText: 'దీనిని నేను ఖచ్చితంగా నిర్ధారించలేను. దయచేసి కిసాన్ కాల్ సెంటర్ లేదా కేవీకేను సంప్రదించండి.',
    steps: [
      {
        icon: 'phone',
        text: 'సురక్షిత సలహా కోసం కిసాన్ కాల్ సెంటర్ 1800-180-1551 కు కాల్ చేయండి.',
      },
    ],
  },
  hi: {
    spokenText: 'मैं इस उपचार की सुरक्षित पुष्टि नहीं कर सकता। कृपया किसान कॉल सेंटर या स्थानीय केवीके से संपर्क करें।',
    steps: [
      {
        icon: 'phone',
        text: 'सुरक्षित सलाह के लिए किसान कॉल सेंटर 1800-180-1551 पर कॉल करें।',
      },
    ],
  },
};

/**
 * Inspects a single string against pesticide dosage, brand name, and definitive diagnosis rules.
 * @param {string} text - Text to inspect.
 * @returns {{safe: boolean, violation: string|null}}
 */
function checkTextSafety(text) {
  if (!text || typeof text !== 'string') return { safe: true, violation: null };
  const lower = text.toLowerCase();

  for (const brand of BANNED_BRAND_NAMES) {
    if (lower.includes(brand)) {
      return { safe: false, violation: `banned_chemical_or_brand:${brand}` };
    }
  }

  if (DOSAGE_PATTERN.test(text)) {
    return { safe: false, violation: 'chemical_dosage_detected' };
  }

  for (const pattern of DEFINITIVE_DIAGNOSIS_PATTERNS) {
    if (pattern.test(text)) {
      return { safe: false, violation: 'definitive_diagnosis_claim' };
    }
  }

  return { safe: true, violation: null };
}

/**
 * Validates and sanitizes an entire backend chat response object.
 * Replaces unsafe advice with a polite Kisan Call Centre fallback.
 * @param {object} responsePayload - Draft response from aiService.
 * @param {string} [language='en'] - Active language code ('en' | 'te' | 'hi').
 * @returns {object} Verified safe response payload.
 */
export function enforceSafetyRules(responsePayload, language = 'en') {
  const lang = SAFE_FALLBACKS[language] ? language : 'en';
  const textsToCheck = [
    responsePayload.spokenText,
    responsePayload.displayText,
    responsePayload.possibleCause,
    ...(responsePayload.steps || []).map((s) => s.text),
  ];

  for (const candidate of textsToCheck) {
    const check = checkTextSafety(candidate);
    if (!check.safe) {
      logInfo('safetyService', `Blocked unsafe response (${check.violation}); returning safe fallback.`);
      const fallback = SAFE_FALLBACKS[lang];
      return {
        ...responsePayload,
        spokenText: fallback.spokenText,
        displayText: fallback.spokenText,
        possibleCause: '',
        steps: fallback.steps,
        safetyFiltered: true,
        safetyReason: check.violation,
        escalateToExpert: true,
      };
    }
  }

  // Enforce maximum 3 advice steps
  const boundedSteps = Array.isArray(responsePayload.steps)
    ? responsePayload.steps.slice(0, 3)
    : [];

  return {
    ...responsePayload,
    steps: boundedSteps,
    safetyFiltered: false,
  };
}
