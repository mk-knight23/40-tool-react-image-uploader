import { describe, it, expect } from "vitest";
import { inputSchemas, tagsOutput, filenameOutput, qualityOutput } from "./schemas";

const validImage = `data:image/png;base64,${"A".repeat(64)}`;

describe("input schemas", () => {
  it("accepts a valid base64 image data URL for alt-text", () => {
    const result = inputSchemas["alt-text"].safeParse({ image: validImage });
    expect(result.success).toBe(true);
  });

  it("accepts an optional bounded context string", () => {
    const result = inputSchemas["alt-text"].safeParse({ image: validImage, context: "a beach" });
    expect(result.success).toBe(true);
  });

  it("rejects a non-data-url image string", () => {
    const result = inputSchemas["alt-text"].safeParse({ image: "https://example.com/a.png" });
    expect(result.success).toBe(false);
  });

  it("rejects unknown fields because schemas are strict", () => {
    const result = inputSchemas["alt-text"].safeParse({ image: validImage, secret: "x" });
    expect(result.success).toBe(false);
  });

  it("rejects a context longer than the 500-char cap", () => {
    const result = inputSchemas.caption.safeParse({ image: validImage, context: "x".repeat(501) });
    expect(result.success).toBe(false);
  });

  it("validates the social platform enum", () => {
    expect(inputSchemas.social.safeParse({ image: validImage, platform: "instagram" }).success).toBe(
      true,
    );
    expect(inputSchemas.social.safeParse({ image: validImage, platform: "myspace" }).success).toBe(
      false,
    );
  });
});

describe("output schemas", () => {
  it("requires between 3 and 12 tags and at least one category", () => {
    expect(tagsOutput.safeParse({ tags: ["a", "b", "c"], categories: ["nature"] }).success).toBe(
      true,
    );
    expect(tagsOutput.safeParse({ tags: ["a"], categories: ["nature"] }).success).toBe(false);
    expect(tagsOutput.safeParse({ tags: ["a", "b", "c"], categories: [] }).success).toBe(false);
  });

  it("accepts a short kebab-case filename", () => {
    expect(filenameOutput.safeParse({ filename: "red-shoes-on-sand" }).success).toBe(true);
  });

  it("bounds the quality rating to an integer 1..5", () => {
    const ok = qualityOutput.safeParse({
      rating: 4,
      blur: "none",
      exposure: "ok",
      issues: [],
      summary: "Sharp and well exposed.",
    });
    expect(ok.success).toBe(true);
    const bad = qualityOutput.safeParse({
      rating: 9,
      blur: "none",
      exposure: "ok",
      issues: [],
      summary: "x",
    });
    expect(bad.success).toBe(false);
  });
});
