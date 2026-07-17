import { describe, it, expect, beforeEach } from "vitest";
import { consumeQuota, resetQuota } from "./quota";
import { SERVER_DAILY_QUOTA } from "./config";

const DAY = Date.parse("2026-07-17T10:00:00Z");
const NEXT_DAY = Date.parse("2026-07-18T10:00:00Z");

describe("consumeQuota", () => {
  beforeEach(() => resetQuota());

  it("counts up and reports the remaining allowance", () => {
    const first = consumeQuota("1.2.3.4", DAY);
    expect(first.ok).toBe(true);
    expect(first.used).toBe(1);
    expect(first.remaining).toBe(SERVER_DAILY_QUOTA - 1);
  });

  it("tracks separate keys independently", () => {
    consumeQuota("a", DAY);
    const b = consumeQuota("b", DAY);
    expect(b.used).toBe(1);
  });

  it("blocks once the daily limit is reached", () => {
    for (let i = 0; i < SERVER_DAILY_QUOTA; i++) consumeQuota("heavy", DAY);
    const blocked = consumeQuota("heavy", DAY);
    expect(blocked.ok).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.used).toBe(SERVER_DAILY_QUOTA);
  });

  it("resets the counter when the UTC day changes", () => {
    for (let i = 0; i < SERVER_DAILY_QUOTA; i++) consumeQuota("roller", DAY);
    const nextDay = consumeQuota("roller", NEXT_DAY);
    expect(nextDay.ok).toBe(true);
    expect(nextDay.used).toBe(1);
  });
});
