// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { track, bucketBytes } from "./analytics";

describe("bucketBytes", () => {
  it("buckets sizes into coarse ranges and never leaks exact bytes", () => {
    expect(bucketBytes(50 * 1024)).toBe("<100KB");
    expect(bucketBytes(500 * 1024)).toBe("100KB-1MB");
    expect(bucketBytes(5 * 1024 * 1024)).toBe("1-10MB");
    expect(bucketBytes(20 * 1024 * 1024)).toBe(">10MB");
  });

  it("puts boundary values in the higher bucket", () => {
    expect(bucketBytes(100 * 1024)).toBe("100KB-1MB");
    expect(bucketBytes(1024 * 1024)).toBe("1-10MB");
  });
});

describe("track (consent- and production-gated no-op)", () => {
  beforeEach(() => {
    window.dataLayer = undefined;
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("does nothing outside production even with consent and a container id", () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("NEXT_PUBLIC_GTM_ID", "GTM-TEST");
    localStorage.setItem("vv-prefs", JSON.stringify({ analyticsConsent: true }));
    track("tool_opened");
    expect(window.dataLayer).toBeUndefined();
  });

  it("does nothing in production when no container id is configured", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_GTM_ID", "");
    localStorage.setItem("vv-prefs", JSON.stringify({ analyticsConsent: true }));
    track("tool_opened");
    expect(window.dataLayer).toBeUndefined();
  });

  it("does nothing in production with an id but without consent", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_GTM_ID", "GTM-TEST");
    localStorage.setItem("vv-prefs", JSON.stringify({ analyticsConsent: false }));
    track("tool_opened");
    expect(window.dataLayer).toBeUndefined();
  });

  it("pushes an event only when production, id, and consent all hold", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_GTM_ID", "GTM-TEST");
    localStorage.setItem("vv-prefs", JSON.stringify({ analyticsConsent: true }));
    track("tool_completed", { count: 3 });
    expect(window.dataLayer).toEqual([{ event: "tool_completed", count: 3 }]);
  });
});
