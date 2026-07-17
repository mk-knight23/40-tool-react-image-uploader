"use client";

import { useEffect } from "react";
import { track, type AnalyticsEvent, type AnalyticsParams } from "@/lib/analytics";

interface ViewTrackerProps {
  event: AnalyticsEvent;
  params?: AnalyticsParams;
}

/**
 * Fires a single analytics event when a page mounts. track() is itself gated on
 * consent + production + a configured GTM ID, so this is a no-op until all three
 * hold — it never sends anything on its own.
 */
export function ViewTracker({ event, params }: ViewTrackerProps) {
  useEffect(() => {
    track(event, params);
    // Intentionally fire once on mount; params are static per page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
