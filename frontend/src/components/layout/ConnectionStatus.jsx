// Purpose: Shows live connection status (Connected, Poor Connection, Offline) and an offline notice banner when needed.
import React from 'react';
import { Wifi, WifiOff, AlertTriangle } from 'lucide-react';

/**
 * Displays a clear status pill for network/backend availability.
 */
export function ConnectionStatus({ status, t }) {
  const config = {
    connected: {
      label: t.connection.connected,
      icon: Wifi,
      classes: 'bg-emerald-900/50 text-emerald-50 border-emerald-300/40',
    },
    poor: {
      label: t.connection.poor,
      icon: AlertTriangle,
      classes: 'bg-amber-700 text-amber-50 border-amber-300/60',
    },
    offline: {
      label: t.connection.offline,
      icon: WifiOff,
      classes: 'bg-red-800 text-red-50 border-red-300/60',
    },
  }[status] || {
    label: t.connection.offline,
    icon: WifiOff,
    classes: 'bg-red-800 text-red-50 border-red-300/60',
  };

  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs sm:text-sm font-semibold border ${config.classes}`}
      role="status"
      aria-live="polite"
    >
      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>{config.label}</span>
    </span>
  );
}
