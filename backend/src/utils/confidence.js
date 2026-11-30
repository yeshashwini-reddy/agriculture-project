// Purpose: Calculates and evaluates retrieval confidence scores against the configured threshold.

/**
 * Returns the configured minimum confidence threshold from environment variables.
 * Defaults to 0.6 if missing or invalid.
 * @returns {number} Confidence threshold between 0 and 1.
 */
export function getConfidenceThreshold() {
  const raw = Number(process.env.CONFIDENCE_THRESHOLD);
  if (Number.isFinite(raw) && raw > 0 && raw <= 1) {
    return raw;
  }
  return 0.6;
}

/**
 * Clamps a numeric score safely into the [0, 1] interval and rounds to two decimals.
 * @param {number} value - Raw score.
 * @returns {number} Normalized score between 0 and 1.
 */
export function normalizeScore(value) {
  if (!Number.isFinite(value)) return 0;
  return Math.round(Math.max(0, Math.min(1, value)) * 100) / 100;
}

/**
 * Checks whether ranked retrieval results are confident and unambiguous enough to advise.
 * Returns low confidence if the top score is below threshold or if top two results conflict.
 * @param {Array<{score: number, id: string, symptom: string}>} rankedResults - Ranked knowledge entries.
 * @param {number} [threshold] - Optional override threshold.
 * @returns {{isLowConfidence: boolean, reason: string, topScore: number, threshold: number}}
 */
export function evaluateConfidence(rankedResults, threshold = getConfidenceThreshold()) {
  if (!rankedResults || rankedResults.length === 0) {
    return {
      isLowConfidence: true,
      reason: 'no_matching_knowledge',
      topScore: 0,
      threshold,
    };
  }

  const top = rankedResults[0];
  const second = rankedResults[1];

  if (top.score < threshold) {
    return {
      isLowConfidence: true,
      reason: 'below_threshold',
      topScore: top.score,
      threshold,
    };
  }

  // Flag conflict when two different conditions score nearly identically on the same query.
  if (second && top.crop === second.crop && Math.abs(top.score - second.score) < 0.05 && top.score < 0.78) {
    return {
      isLowConfidence: true,
      reason: 'conflicting_matches',
      topScore: top.score,
      threshold,
    };
  }

  return {
    isLowConfidence: false,
    reason: 'confident_match',
    topScore: top.score,
    threshold,
  };
}
