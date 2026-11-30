// Purpose: Validates knowledge search requests and returns ranked agricultural entries with confidence scores.
import { searchKnowledge } from '../services/retrievalService.js';

/**
 * POST /api/knowledge/search
 */
export function handleSearchKnowledge(req, res, next) {
  try {
    const { crop, symptoms, query, language, weather } = req.body || {};
    if (!crop && !symptoms && !query) {
      return res.status(400).json({
        error: 'Provide at least crop, symptoms, or query to search knowledge.',
        timestamp: new Date().toISOString(),
      });
    }

    const result = searchKnowledge({ crop, symptoms, query, language, weather });
    return res.json(result);
  } catch (err) {
    return next(err);
  }
}
