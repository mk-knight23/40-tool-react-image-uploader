import { SERVER_DAILY_QUOTA } from "./config";

/**
 * In-memory per-IP daily quota (best-effort backstop, STANDARDS §10).
 *
 * Same limitation as the rate limiter: per-instance memory, resets on restart,
 * not shared across serverless lambdas. The browser tracks its own daily
 * counter for the UI indicator; this exists so a single IP cannot hammer the
 * gateway without limit on a given instance.
 */
interface DailyCount {
  day: string;
  used: number;
}

const counts = new Map<string, DailyCount>();

/** UTC day key, e.g. "2026-07-17". */
function today(now: number): string {
  return new Date(now).toISOString().slice(0, 10);
}

export interface QuotaResult {
  ok: boolean;
  used: number;
  limit: number;
  remaining: number;
}

/** Consume one unit of `key`'s daily quota. */
export function consumeQuota(key: string, now = Date.now()): QuotaResult {
  const day = today(now);
  const current = counts.get(key);
  const used = current && current.day === day ? current.used : 0;

  if (used >= SERVER_DAILY_QUOTA) {
    return { ok: false, used, limit: SERVER_DAILY_QUOTA, remaining: 0 };
  }

  const next = used + 1;
  counts.set(key, { day, used: next });
  return {
    ok: true,
    used: next,
    limit: SERVER_DAILY_QUOTA,
    remaining: SERVER_DAILY_QUOTA - next,
  };
}

/** Test/maintenance helper — clears all counters. */
export function resetQuota(): void {
  counts.clear();
}
