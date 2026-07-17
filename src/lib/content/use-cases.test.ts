import { describe, it, expect } from "vitest";
import { USE_CASES, getUseCase, relatedUseCases } from "./use-cases";

describe("USE_CASES registry", () => {
  it("ships at least the five required use-cases (STANDARDS §4)", () => {
    expect(USE_CASES.length).toBeGreaterThanOrEqual(5);
  });

  it("has unique slugs and an audience for every page", () => {
    const slugs = USE_CASES.map((u) => u.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const useCase of USE_CASES) {
      expect(useCase.slug).toMatch(/^[a-z0-9-]+$/);
      expect(useCase.audience.length).toBeGreaterThan(0);
    }
  });
});

describe("getUseCase", () => {
  it("returns a use-case for a known slug", () => {
    expect(getUseCase("favicon-pipeline")?.title).toContain("favicon");
  });

  it("returns undefined for an unknown slug", () => {
    expect(getUseCase("nope")).toBeUndefined();
  });
});

describe("relatedUseCases", () => {
  it("excludes the current page and caps the count", () => {
    const related = relatedUseCases("favicon-pipeline", 2);
    expect(related).toHaveLength(2);
    expect(related.some((u) => u.slug === "favicon-pipeline")).toBe(false);
  });
});
