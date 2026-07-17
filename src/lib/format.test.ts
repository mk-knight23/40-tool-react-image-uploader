import { describe, it, expect } from "vitest";
import { formatBytes, formatDims, formatDate, slugify, percentDelta } from "./format";

describe("formatBytes", () => {
  it("returns an em dash for negative or non-finite input", () => {
    expect(formatBytes(-1)).toBe("—");
    expect(formatBytes(Number.NaN)).toBe("—");
    expect(formatBytes(Number.POSITIVE_INFINITY)).toBe("—");
  });

  it("keeps small byte counts in whole bytes", () => {
    expect(formatBytes(0)).toBe("0 B");
    expect(formatBytes(512)).toBe("512 B");
  });

  it("promotes to KB and MB as size grows", () => {
    expect(formatBytes(1024)).toBe("1 KB");
    expect(formatBytes(1536)).toBe("1.5 KB");
    expect(formatBytes(5 * 1024 * 1024)).toBe("5 MB");
  });

  it("drops the decimal once a unit reaches three digits", () => {
    expect(formatBytes(500 * 1024)).toBe("500 KB");
  });
});

describe("formatDims", () => {
  it("joins width and height with a multiplication sign", () => {
    expect(formatDims(1920, 1080)).toBe("1920×1080");
  });
});

describe("formatDate", () => {
  it("renders a timestamp as a human-readable string containing the year", () => {
    const formatted = formatDate(Date.parse("2026-07-17T10:00:00Z"));
    expect(formatted).toContain("2026");
    expect(formatted.length).toBeGreaterThan(0);
  });
});

describe("slugify", () => {
  it("strips the extension and lowercases", () => {
    expect(slugify("My Photo.JPG")).toBe("my-photo");
  });

  it("collapses runs of non-alphanumerics into single hyphens", () => {
    expect(slugify("beach __ sunset!!.png")).toBe("beach-sunset");
  });

  it("removes diacritics", () => {
    expect(slugify("Café Señor.webp")).toBe("cafe-senor");
  });

  it("falls back to 'image' when nothing usable remains", () => {
    expect(slugify("___.png")).toBe("image");
    expect(slugify(".gif")).toBe("image");
  });
});

describe("percentDelta", () => {
  it("returns an em dash when the baseline is zero or negative", () => {
    expect(percentDelta(0, 100)).toBe("—");
  });

  it("uses a minus sign for a reduction", () => {
    expect(percentDelta(1000, 250)).toBe("−75%");
  });

  it("uses a plus sign for an increase", () => {
    expect(percentDelta(100, 150)).toBe("+50%");
  });
});
