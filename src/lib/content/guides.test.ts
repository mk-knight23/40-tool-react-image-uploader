import { describe, it, expect } from "vitest";
import { GUIDES, getGuide, relatedGuides } from "./guides";

describe("GUIDES registry", () => {
  it("ships at least the eight required original guides (STANDARDS §4)", () => {
    expect(GUIDES.length).toBeGreaterThanOrEqual(8);
  });

  it("has unique, non-empty slugs, titles, and descriptions", () => {
    const slugs = GUIDES.map((g) => g.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const guide of GUIDES) {
      expect(guide.slug).toMatch(/^[a-z0-9-]+$/);
      expect(guide.title.length).toBeGreaterThan(0);
      expect(guide.description.length).toBeGreaterThan(0);
      expect(guide.readingMinutes).toBeGreaterThan(0);
    }
  });
});

describe("getGuide", () => {
  it("returns a guide for a known slug", () => {
    expect(getGuide("png-vs-webp-vs-avif")?.title).toContain("PNG");
  });

  it("returns undefined for an unknown slug", () => {
    expect(getGuide("does-not-exist")).toBeUndefined();
  });
});

describe("relatedGuides", () => {
  it("excludes the current guide and caps the count", () => {
    const related = relatedGuides("png-vs-webp-vs-avif", 3);
    expect(related).toHaveLength(3);
    expect(related.some((g) => g.slug === "png-vs-webp-vs-avif")).toBe(false);
  });
});
