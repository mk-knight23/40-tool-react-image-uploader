import { RATE_LIMIT } from "./config";

/**
 * In-memory per-IP token bucket (best-effort, STANDARDS §8).
 *
 * Limitation, documented on purpose: buckets live in this module's memory, so
 * they are per server instance and reset on restart. On serverless this means
 * limits are approximate (each lambda has its own map). It is an abuse speed
 * bump, not a distributed guarantee — a shared store (e.g. Redis) would be
 * needed for that, which v1 intentionally avoids (local-first, no infra).
 */
interface Bucket {
  tokens: number;
  updatedAt: number;
}

const buckets = new Map<string, Bucket>();
const REFILL_PER_MS = RATE_LIMIT.refillPerMinute / 60_000;

export interface RateResult {
  ok: boolean;
  /** Milliseconds until at least one token is available (0 when ok). */
  retryAfterMs: number;
}

/** Attempt to consume one token for `key`. */
export function takeToken(key: string, now = Date.now()): RateResult {
  const existing = buckets.get(key);
  const bucket: Bucket = existing ?? { tokens: RATE_LIMIT.capacity, updatedAt: now };

  const elapsed = now - bucket.updatedAt;
  const refilled = Math.min(RATE_LIMIT.capacity, bucket.tokens + elapsed * REFILL_PER_MS);

  if (refilled >= 1) {
    buckets.set(key, { tokens: refilled - 1, updatedAt: now });
    return { ok: true, retryAfterMs: 0 };
  }

  buckets.set(key, { tokens: refilled, updatedAt: now });
  const retryAfterMs = Math.ceil((1 - refilled) / REFILL_PER_MS);
  return { ok: false, retryAfterMs };
}

/** Test/maintenance helper — clears all buckets. */
export function resetRateLimiter(): void {
  buckets.clear();
}
