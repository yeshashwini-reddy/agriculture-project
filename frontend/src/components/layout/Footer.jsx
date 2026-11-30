// Purpose: Displays the formal prototype disclaimer and institutional guidance note in the footer.
import React from 'react';

/**
 * Accessible footer reminding users to verify critical decisions with local KVK experts.
 */
export function Footer({ t }) {
  return (
    <footer className="mt-8 border-t border-cream-300 bg-cream-200/70 py-5 px-4">
      <div className="max-w-3xl mx-auto text-center text-sm text-agri-800">
        <p>{t.app.footerNote}</p>
      </div>
    </footer>
  );
}
