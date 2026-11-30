// Purpose: Displays mandi agricultural market prices with unit, date, source, and SIMULATED (DEMO) labelling.
import React from 'react';
import { IndianRupee, Store } from 'lucide-react';

/**
 * Displays crop minimum, maximum, and modal mandi prices clearly.
 */
export function MandiPriceCard({ mandi, language, t }) {
  if (!mandi) return null;

  const cropLabel = mandi.cropLabels?.[language] || mandi.cropLabels?.en || mandi.crop;
  const marketLabel = mandi.marketName?.[language] || mandi.marketName?.en;

  return (
    <section
      aria-label={t.sections.mandiHeading}
      className="bg-white rounded-2xl border border-cream-300 shadow-sm p-4 sm:p-5 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Store className="w-5 h-5 text-agri-700 shrink-0" aria-hidden="true" />
          <h2 className="text-lg font-bold text-agri-900">
            {t.sections.mandiHeading} — {cropLabel}
          </h2>
        </div>
        <span className="px-2.5 py-1 rounded-full text-xs font-bold border bg-amber-100 text-amber-900 border-amber-400">
          {mandi.isSimulated ? t.badges.simulated : t.badges.live}
        </span>
      </div>

      <p className="text-base font-semibold text-agri-800">
        {t.mandi.market}: {marketLabel}
      </p>

      <div className="grid grid-cols-3 gap-2.5 text-center">
        <div className="rounded-xl bg-cream-100 p-3 border border-cream-300">
          <div className="text-xs font-semibold text-agri-700">{t.mandi.minPrice}</div>
          <div className="text-lg font-bold text-agri-900 flex items-center justify-center gap-0.5 mt-0.5">
            <IndianRupee className="w-4 h-4" aria-hidden="true" />
            <span>{mandi.minPrice}</span>
          </div>
        </div>
        <div className="rounded-xl bg-agri-50 p-3 border-2 border-agri-500">
          <div className="text-xs font-bold text-agri-800">{t.mandi.modalPrice}</div>
          <div className="text-lg font-bold text-agri-900 flex items-center justify-center gap-0.5 mt-0.5">
            <IndianRupee className="w-4 h-4" aria-hidden="true" />
            <span>{mandi.modalPrice}</span>
          </div>
        </div>
        <div className="rounded-xl bg-cream-100 p-3 border border-cream-300">
          <div className="text-xs font-semibold text-agri-700">{t.mandi.maxPrice}</div>
          <div className="text-lg font-bold text-agri-900 flex items-center justify-center gap-0.5 mt-0.5">
            <IndianRupee className="w-4 h-4" aria-hidden="true" />
            <span>{mandi.maxPrice}</span>
          </div>
        </div>
      </div>

      <div className="text-xs text-agri-800/80 flex flex-wrap justify-between gap-2 border-t border-cream-200 pt-2">
        <span>
          {mandi.unit} • {t.mandi.date}: {mandi.priceDate}
        </span>
        <span>
          {t.mandi.sourceLabel}: {mandi.source}
        </span>
      </div>
    </section>
  );
}
