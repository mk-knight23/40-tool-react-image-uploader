import { describe, it, expect } from "vitest";
import { isAcceptedType } from "./ingest";

describe("isAcceptedType", () => {
  it("accepts the supported raster formats", () => {
    for (const type of ["image/png", "image/jpeg", "image/webp", "image/gif", "image/avif"]) {
      expect(isAcceptedType(type)).toBe(true);
    }
  });

  it("rejects unsupported or empty types", () => {
    expect(isAcceptedType("image/tiff")).toBe(false);
    expect(isAcceptedType("image/svg+xml")).toBe(false);
    expect(isAcceptedType("application/pdf")).toBe(false);
    expect(isAcceptedType("")).toBe(false);
  });
});
