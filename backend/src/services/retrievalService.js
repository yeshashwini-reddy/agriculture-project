// Purpose: Searches the structured agricultural knowledge base using keyword, crop, and symptom scoring.
// Note: Designed with a clean interface so vector/embedding RAG retrieval can be plugged in later without API changes.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { normalizeCropName } from './mandiService.js';
import { evaluateConfidence, normalizeScore } from '../utils/confidence.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const knowledgeBase = JSON.parse(
  fs.readFileSync(path.join(__dirname, '../data/knowledgeBase.json'), 'utf8')
);

const SYMPTOM_SYNONYMS = {
  yellow_spots: ['yellow spot', 'yellow spots', 'spots', 'blight', 'yellow', 'పసుపు మచ్చలు', 'మచ్చలు', 'పీలే धब्बे', 'पीले धब्बे', 'धब्बे'],
  leaf_curl: ['curl', 'curling', 'curled', 'crinkle', 'ముడుచు', 'ముడత', 'मुड़'],
  wilting: ['wilt', 'wilting', 'drooping', 'drying', 'dry', 'వాడి', 'ఎండి', 'मुरझा', 'सूख'],
  brown_spots: ['brown', 'blast', 'spindle', 'lesion', 'గోధుమ', 'అగ్గితెగులు', 'भूरे', 'झोंका'],
  yellowing_leaves: ['yellowing', 'pale', 'yellow leaves', 'nutrient', 'urea', 'nitrogen', 'zinc', 'పసుపు', 'పోషక', 'पीला', 'पीले', 'यूरिया'],
  waterlogging: ['waterlog', 'waterlogging', 'flood', 'submerged', 'stagnant', 'rot', 'drainage', 'నీరు', 'ముంపు', 'వరద', 'जलभराव', 'बाढ़'],
  reddening_curling: ['red', 'reddening', 'reddish', 'ఎర్ర', 'लाल'],
  boll_damage: ['boll', 'bollworm', 'worm', 'hole', 'holes', 'flower drop', 'కాయ', 'రంధ్ర', 'పురుగు', 'टिंडे', 'छेद', 'सुंडी'],
  pod_borer: ['pod', 'borer', 'hole', 'holes', 'caterpillar', 'worm', 'కాయ', 'రంధ్రం', 'పురుగు', 'फली', 'छेद', 'इल्ली'],
  yellow_mosaic: ['mosaic', 'mottle', 'patches', 'yellow', 'మచ్చల వల', 'పసుపు', 'मोजेक', 'चकत्ते'],
};

/**
 * Scores a single knowledge entry against extracted crop, symptom phrases, and weather context.
 * @param {object} entry - Entry from knowledgeBase.json.
 * @param {{crop: string|null, symptoms: string[], queryText: string, weather?: object|null}} params
 * @returns {number} Confidence score in [0, 1].
 */
function scoreEntry(entry, { crop, symptoms, queryText, weather }) {
  let score = 0;
  const combinedQuery = `${queryText || ''} ${(symptoms || []).join(' ')}`.toLowerCase();

  // 1. Crop match contributes up to 0.40
  if (crop) {
    if (entry.crop === crop) {
      score += 0.4;
    } else {
      // Strong penalty when user explicitly specified a different crop
      return 0.05;
    }
  }

  // 2. Direct symptom key / synonym match contributes up to 0.45
  const synonymList = SYMPTOM_SYNONYMS[entry.symptom] || [];
  let synonymHits = 0;
  for (const phrase of synonymList) {
    if (combinedQuery.includes(phrase.toLowerCase())) {
      synonymHits += 1;
    }
  }
  if (synonymHits > 0) {
    score += Math.min(0.45, 0.28 + synonymHits * 0.09);
  }

  // 3. Keyword overlap across multilingual keywords contributes up to 0.20
  let keywordHits = 0;
  for (const kw of entry.keywords) {
    if (combinedQuery.includes(kw.toLowerCase())) {
      keywordHits += 1;
    }
  }
  if (keywordHits > 0) {
    score += Math.min(0.2, keywordHits * 0.06);
  }

  // 4. Weather alignment bonus contributes up to 0.08
  if (weather) {
    const humidOrRainy =
      (weather.humidityPercent && weather.humidityPercent >= 70) ||
      (weather.recentRainfallMm && weather.recentRainfallMm >= 5) ||
      combinedQuery.includes('rain') ||
      combinedQuery.includes('వర్షం') ||
      combinedQuery.includes('बारिश');

    if (humidOrRainy && entry.relevantWeatherConditions?.prefersHighHumidity) {
      score += 0.08;
    }
  }

  return normalizeScore(score);
}

/**
 * Searches the knowledge base and returns ranked matches along with confidence evaluation.
 * @param {{crop?: string, symptoms?: string[]|string, query?: string, language?: string, weather?: object}} input
 * @returns {object} Ranked entries, confidence metadata, and source info.
 */
export function searchKnowledge(input = {}) {
  const canonicalCrop = input.crop ? normalizeCropName(input.crop) : null;
  const symptomsArray = Array.isArray(input.symptoms)
    ? input.symptoms
    : input.symptoms
      ? [String(input.symptoms)]
      : [];
  const queryText = input.query || symptomsArray.join(' ');

  const ranked = knowledgeBase
    .map((entry) => ({
      ...entry,
      score: scoreEntry(entry, {
        crop: canonicalCrop,
        symptoms: symptomsArray,
        queryText,
        weather: input.weather || null,
      }),
    }))
    .filter((entry) => entry.score > 0.1)
    .sort((a, b) => b.score - a.score);

  const confidenceReport = evaluateConfidence(ranked);

  return {
    entries: ranked.slice(0, 3),
    topEntry: ranked[0] || null,
    confidence: confidenceReport.topScore,
    isLowConfidence: confidenceReport.isLowConfidence,
    confidenceReason: confidenceReport.reason,
    threshold: confidenceReport.threshold,
    source: 'Seeded Agricultural Knowledge Base (ICAR / SAU reference notes)',
    timestamp: new Date().toISOString(),
    isSimulated: false,
    dataType: 'SEEDED KNOWLEDGE',
  };
}
