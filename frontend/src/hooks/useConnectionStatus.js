// Purpose: Monitors browser online status and backend /api/health latency to classify connection quality.
import { useState, useEffect, useCallback } from 'react';
import { checkBackendHealth } from '../services/aiService.js';

/**
 * Tracks 'connected', 'poor', or 'offline' status and reports whether backend is in DEMO mode.
 */
export function useConnectionStatus() {
  const [status, setStatus] = useState(
    typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'connected'
  );
  const [backendMode, setBackendMode] = useState('demo');
  const [lastChecked, setLastChecked] = useState(null);

  const pingBackend = useCallback(async () => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setStatus('offline');
      return;
    }

    const start = performance.now();
    try {
      const health = await checkBackendHealth();
      const elapsed = performance.now() - start;
      setBackendMode(health.mode || 'demo');
      setLastChecked(health.timestamp || new Date().toISOString());
      setStatus(elapsed > 2000 ? 'poor' : 'connected');
    } catch {
      setStatus('offline');
    }
  }, []);

  useEffect(() => {
    pingBackend();
    const intervalId = setInterval(pingBackend, 15000);

    const handleOnline = () => pingBackend();
    const handleOffline = () => setStatus('offline');

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      clearInterval(intervalId);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [pingBackend]);

  return {
    connectionStatus: status,
    backendMode,
    lastChecked,
    refreshConnection: pingBackend,
  };
}
