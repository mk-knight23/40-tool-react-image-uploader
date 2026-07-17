// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from "vitest";
import { analyticsAvailable, loadGtm } from "./consent";

describe("analyticsAvailable", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("is false outside production (no GTM id configured in tests)", () => {
    expect(analyticsAvailable()).toBe(false);
  });
});

describe("loadGtm", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    document.getElementById("gtm-script")?.remove();
  });

  it("does not inject the GTM script when analytics are unavailable", () => {
    loadGtm();
    expect(document.getElementById("gtm-script")).toBeNull();
  });
});
