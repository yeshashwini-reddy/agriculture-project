// Purpose: Validates /api/chat inputs and returns safety-checked agricultural responses.
import { generateAdvisoryResponse } from '../services/aiService.js';

/**
 * POST /api/chat
 */
export async function handleChat(req, res, next) {
  try {
    const body = req.body || {};
    if (!body.language || typeof body.language !== 'string') {
      return res.status(400).json({
        error: 'A valid "language" ("en", "te", or "hi") is required.',
        timestamp: new Date().toISOString(),
      });
    }

    const response = await generateAdvisoryResponse(body);
    return res.json(response);
  } catch (err) {
    return next(err);
  }
}
