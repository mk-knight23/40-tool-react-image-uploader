import { describe, it, expect, beforeEach } from "vitest";
import { takeToken, resetRateLimiter } from "./rate-limit";
import { RATE_LIMIT } from "./config";

const T0 = 1_000_000;

describe("takeToken", () => {
  beforeEach(() => resetRateLimiter());

  it("allows a full burst up to the bucket capacity", () => {
    for (let i = 0; i < RATE_LIMIT.capacity; i++) {
      expect(takeToken("burst", T0).ok).toBe(true);
    }
  });

  it("denies the next request once the bucket is empty and reports a retry delay", () => {
    for (let i = 0; i < RATE_LIMIT.capacity; i++) takeToken("empty", T0);
    const denied = takeToken("empty", T0);
    expect(denied.ok).toBe(false);
    expect(denied.retryAfterMs).toBeGreaterThan(0);
  });

  it("refills over time so a later request succeeds", () => {
    for (let i = 0; i < RATE_LIMIT.capacity; i++) takeToken("refill", T0);
    const denied = takeToken("refill", T0);
    const allowed = takeToken("refill", T0 + denied.retryAfterMs);
    expect(allowed.ok).toBe(true);
  });

  it("keeps buckets separate per key", () => {
    for (let i = 0; i < RATE_LIMIT.capacity; i++) takeToken("keyA", T0);
    expect(takeToken("keyB", T0).ok).toBe(true);
  });
});
