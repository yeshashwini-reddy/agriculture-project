// Purpose: Validates crop/district parameters and returns mandi market price data.
import { getMandiPrices } from '../services/mandiService.js';

/**
 * GET /api/mandi?crop=...&district=...
 */
export async function handleGetMandi(req, res, next) {
  try {
    const crop = String(req.query.crop || '').trim();
    const district = String(req.query.district || '').trim();

    if (!crop) {
      return res.status(400).json({
        error: 'The "crop" query parameter is required.',
        timestamp: new Date().toISOString(),
      });
    }

    const result = await getMandiPrices(crop, district);
    if (!result.found) {
      return res.status(404).json({
        error: result.message,
        source: 'Mandi Price Directory',
        timestamp: new Date().toISOString(),
        isSimulated: true,
      });
    }

    return res.json(result.mandi);
  } catch (err) {
    return next(err);
  }
}
