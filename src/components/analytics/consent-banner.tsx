"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getPrefs, setPrefs } from "@/lib/prefs";
import { analyticsAvailable, loadGtm } from "@/lib/consent";

/**
 * Consent banner (STANDARDS §6, DESIGN_SYSTEM cookie banner). Default is
 * declined: no GTM script loads until the user explicitly accepts. The banner
 * shows only until a choice is made; the choice is changeable at /cookies and
 * /settings. Equal-weight Accept/Decline, no dark patterns.
 */
export function ConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const prefs = getPrefs();
    // If a prior session already consented, honor it (load GTM when available).
    if (prefs.consentDecided) {
      if (prefs.analyticsConsent) loadGtm();
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reveal after mount to avoid SSR/hydration mismatch
    setVisible(true);
  }, []);

  function accept() {
    setPrefs({ analyticsConsent: true, consentDecided: true });
    loadGtm();
    setVisible(false);
  }

  function decline() {
    setPrefs({ analyticsConsent: false, consentDecided: true });
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie and analytics consent"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-surface shadow-2"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="text-sm text-ink-muted">
          This tool works fully without analytics. We only load Google Tag Manager if you accept,
          and it never receives your images, file names, or any text — just counts and durations.{" "}
          <Link href="/cookies" className="font-medium text-accent hover:underline">
            Details
          </Link>
          .
          {!analyticsAvailable() ? (
            <span className="text-ink-faint"> No analytics ID is configured in this build.</span>
          ) : null}
        </p>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={decline}
            className="inline-flex h-10 items-center justify-center rounded-control border border-line-strong px-4 text-sm font-medium text-ink hover:bg-surface-sunken"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={accept}
            className="inline-flex h-10 items-center justify-center rounded-control border border-line-strong px-4 text-sm font-medium text-ink hover:bg-surface-sunken"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
