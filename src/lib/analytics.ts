import { getPrefs } from "@/lib/prefs";

/** Shared event union (STANDARDS §6). */
export type AnalyticsEvent =
  | "tool_opened"
  | "tool_started"
  | "tool_completed"
  | "tool_failed"
  | "file_selected"
  | "file_processed"
  | "ai_started"
  | "ai_completed"
  | "ai_failed"
  | "result_exported"
  | "result_copied"
  | "result_shared"
  | "history_opened"
  | "settings_changed"
  | "feedback_submitted"
  | "guide_opened"
  | "quota_reached";

/**
 * Allowed params: counts, bucketed sizes, feature names, durations. NEVER
 * image bytes, file names, keys, or user text (STANDARDS §6).
 */
export type AnalyticsParams = Record<string, string | number | boolean>;

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

/**
 * Consent-gated, production-gated no-op by default. The GTM script itself is
 * only injected when NEXT_PUBLIC_GTM_ID is set, NODE_ENV is production, AND the
 * user accepted analytics — none of which is true in local dev. Until then this
 * function is a typed no-op, which keeps call sites honest and testable.
 */
export function track(event: AnalyticsEvent, params?: AnalyticsParams): void {
  if (typeof window === "undefined") return;
  if (process.env.NODE_ENV !== "production") return;
  if (!process.env.NEXT_PUBLIC_GTM_ID) return;
  if (!getPrefs().analyticsConsent) return;
  window.dataLayer ??= [];
  window.dataLayer.push({ event, ...params });
}

/** Bucket a byte size for analytics — exact sizes are never sent. */
export function bucketBytes(bytes: number): string {
  if (bytes < 100 * 1024) return "<100KB";
  if (bytes < 1024 * 1024) return "100KB-1MB";
  if (bytes < 10 * 1024 * 1024) return "1-10MB";
  return ">10MB";
}
