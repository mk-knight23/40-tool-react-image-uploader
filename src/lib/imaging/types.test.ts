import { describe, it, expect } from "vitest";
import {
  formatHasQuality,
  formatHasAlpha,
  FORMAT_MIME,
  FORMAT_EXT,
  type OutputFormat,
} from "./types";

describe("formatHasQuality", () => {
  it("is false only for PNG (lossless)", () => {
    expect(formatHasQuality("png")).toBe(false);
    expect(formatHasQuality("jpeg")).toBe(true);
    expect(formatHasQuality("webp")).toBe(true);
    expect(formatHasQuality("avif")).toBe(true);
  });
});

describe("formatHasAlpha", () => {
  it("is false only for JPEG (no transparency)", () => {
    expect(formatHasAlpha("jpeg")).toBe(false);
    expect(formatHasAlpha("png")).toBe(true);
    expect(formatHasAlpha("webp")).toBe(true);
    expect(formatHasAlpha("avif")).toBe(true);
  });
});

describe("format lookup tables", () => {
  it("maps every format to a MIME type and file extension", () => {
    const formats: OutputFormat[] = ["png", "jpeg", "webp", "avif"];
    for (const format of formats) {
      expect(FORMAT_MIME[format]).toMatch(/^image\//);
      expect(FORMAT_EXT[format]).toBeTruthy();
    }
    expect(FORMAT_EXT.jpeg).toBe("jpg");
    expect(FORMAT_MIME.webp).toBe("image/webp");
  });
});
