import { describe, it, expect } from "vitest";
import { deterministicFilename } from "./fallback";

describe("deterministicFilename", () => {
  it("combines a slug of the original name with the dimensions", () => {
    expect(deterministicFilename("My Photo.jpg", { width: 800, height: 600 })).toBe(
      "my-photo-800x600",
    );
  });

  it("falls back to 'image' when the name has no usable characters", () => {
    expect(deterministicFilename("___.png", { width: 512, height: 512 })).toBe("image-512x512");
  });

  it("is deterministic for the same inputs (no model involved)", () => {
    const a = deterministicFilename("beach.png", { width: 1, height: 1 });
    const b = deterministicFilename("beach.png", { width: 1, height: 1 });
    expect(a).toBe(b);
  });
});
