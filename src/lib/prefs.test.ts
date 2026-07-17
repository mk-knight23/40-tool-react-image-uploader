// @vitest-environment jsdom
import { describe, it, expect } from "vitest";
import { getPrefs, setPrefs, DEFAULT_PREFS } from "./prefs";

describe("getPrefs", () => {
  it("returns the defaults when nothing is stored", () => {
    expect(getPrefs()).toEqual(DEFAULT_PREFS);
  });

  it("defaults analytics consent to declined and undecided", () => {
    const prefs = getPrefs();
    expect(prefs.analyticsConsent).toBe(false);
    expect(prefs.consentDecided).toBe(false);
  });

  it("merges stored values over the defaults", () => {
    localStorage.setItem("vv-prefs", JSON.stringify({ defaultFormat: "png" }));
    const prefs = getPrefs();
    expect(prefs.defaultFormat).toBe("png");
    expect(prefs.defaultQuality).toBe(DEFAULT_PREFS.defaultQuality);
  });

  it("falls back to defaults when stored JSON is corrupt", () => {
    localStorage.setItem("vv-prefs", "{not json");
    expect(getPrefs()).toEqual(DEFAULT_PREFS);
  });
});

describe("setPrefs", () => {
  it("persists a partial update and returns the merged result", () => {
    const next = setPrefs({ analyticsConsent: true, consentDecided: true });
    expect(next.analyticsConsent).toBe(true);
    expect(getPrefs().analyticsConsent).toBe(true);
  });

  it("keeps previously stored fields when updating another", () => {
    setPrefs({ defaultFormat: "jpeg" });
    setPrefs({ historyEnabled: false });
    const prefs = getPrefs();
    expect(prefs.defaultFormat).toBe("jpeg");
    expect(prefs.historyEnabled).toBe(false);
  });
});
