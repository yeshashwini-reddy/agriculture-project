// Purpose: Displays the formal Farmer Advisor header with agricultural logo, title, and welcome banner.
import React from 'react';
import { Sprout } from 'lucide-react';

/**
 * Top branding header for Farmer Advisor.
 */
export function Header({ t, children }) {
  return (
    <header className="bg-agri-700 text-white shadow-sm">
      <div className="max-w-3xl mx-auto px-4 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
              <Sprout className="w-7 h-7 text-cream-50" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight leading-tight">
                {t.app.title}
              </h1>
              <p className="text-sm sm:text-base text-agri-100 leading-snug">
                {t.app.subtitle}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">{children}</div>
        </div>
        <p className="mt-3 text-base text-cream-50/95 bg-agri-800/60 rounded-xl px-3.5 py-2.5 border border-white/15">
          {t.app.welcome}
        </p>
      </div>
    </header>
  );
}
