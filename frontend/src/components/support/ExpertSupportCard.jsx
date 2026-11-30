// Purpose: Always-accessible Kisan Call Centre helpline card with direct tel: link (1800-180-1551).
import React from 'react';
import { PhoneCall } from 'lucide-react';
import { KISAN_CALL_CENTRE } from '../../utils/constants.js';

/**
 * Provides direct access to government agricultural experts at Kisan Call Centre.
 */
export function ExpertSupportCard({ t, highlighted = false }) {
  return (
    <section
      aria-label={t.sections.expertHeading}
      className={`rounded-2xl p-4 sm:p-5 border-2 shadow-sm space-y-3 ${
        highlighted
          ? 'bg-amber-50 border-amber-500'
          : 'bg-white border-agri-200'
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="w-12 h-12 rounded-xl bg-agri-700 text-white flex items-center justify-center shrink-0">
          <PhoneCall className="w-6 h-6" aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-agri-900">{t.sections.expertHeading}</h2>
          <p className="text-base text-agri-800 mt-0.5">{t.support.kccDescription}</p>
        </div>
      </div>

      <a
        href={KISAN_CALL_CENTRE.telHref}
        className="touch-target w-full min-h-[52px] inline-flex items-center justify-center gap-2.5 rounded-xl bg-agri-700 hover:bg-agri-600 text-white font-bold text-lg shadow-sm transition-colors px-4 py-3"
      >
        <PhoneCall className="w-5 h-5 shrink-0" aria-hidden="true" />
        <span>
          {t.buttons.callExpert} ({KISAN_CALL_CENTRE.numberDisplay})
        </span>
      </a>
    </section>
  );
}
