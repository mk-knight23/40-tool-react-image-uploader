"use client";

import { useEffect, useState } from "react";
import { getPrefs, setPrefs } from "@/lib/prefs";
import { analyticsAvailable, loadGtm } from "@/lib/consent";
import { useToast } from "@/components/ui/toast";

/**
 * Consent control for /cookies (STANDARDS §6). Reflects the current stored
 * choice and lets the user change it at any time. Accepting loads GTM
 * immediately when analytics are available; declining stops all future events
 * (the already-injected script, if any, fully unloads on the next page load).
 */
export function CookiesClient() {
  const { toast } = useToast();
  const [consent, setConsent] = useState<boolean | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration from localStorage after mount
    setConsent(getPrefs().analyticsConsent);
  }, []);

  function choose(accepted: boolean) {
    setPrefs({ analyticsConsent: accepted, consentDecided: true });
    setConsent(accepted);
    if (accepted) loadGtm();
    toast(accepted ? "Analytics enabled" : "Analytics disabled", {
      tone: accepted ? "success" : "default",
    });
  }

  const available = analyticsAvailable();

  return (
    <div className="rounded-surface border border-line bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-medium text-ink">Anonymous analytics</p>
          <p className="mt-1 text-sm text-ink-muted">
            {consent === null
              ? "Reading your current choice…"
              : consent
                ? "You have allowed analytics."
                : "Analytics are off."}
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => choose(false)}
            aria-pressed={consent === false}
            className={[
              "inline-flex h-10 items-center justify-center rounded-control border px-4 text-sm font-medium",
              consent === false
                ? "border-accent bg-accent-wash text-ink"
                : "border-line-strong text-ink hover:bg-surface-sunken",
            ].join(" ")}
          >
            Decline
          </button>
          <button
            type="button"
            onClick={() => choose(true)}
            aria-pressed={consent === true}
            className={[
              "inline-flex h-10 items-center justify-center rounded-control border px-4 text-sm font-medium",
              consent === true
                ? "border-accent bg-accent-wash text-ink"
                : "border-line-strong text-ink hover:bg-surface-sunken",
            ].join(" ")}
          >
            Accept
          </button>
        </div>
      </div>
      {!available ? (
        <p className="text-data mt-4 border-t border-line pt-4 text-sm text-ink-faint">
          No analytics ID is configured in this build, so nothing loads regardless of this setting.
          Your choice is remembered for a build that does have one.
        </p>
      ) : null}
    </div>
  );
}
