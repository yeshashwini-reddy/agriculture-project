// Purpose: Handles GET /api/health requests to report backend availability and demo/live mode.

/**
 * Returns server health status, demo mode flag, and confidence threshold.
 */
export function getHealth(req, res) {
  const demoMode = String(process.env.DEMO_MODE || 'true').toLowerCase() === 'true';
  res.json({
    status: 'ok',
    mode: demoMode ? 'demo' : 'live',
    isSimulated: demoMode,
    source: 'Farmer Advisor Backend API',
    timestamp: new Date().toISOString(),
  });
}
