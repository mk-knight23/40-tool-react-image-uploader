import { describe, it, expect } from "vitest";
import { pipelineDims } from "./pipeline";
import type { Operation } from "./types";

const original = { width: 1920, height: 1080 };

describe("pipelineDims", () => {
  it("returns the original dimensions for an empty op list", () => {
    expect(pipelineDims(original, [])).toEqual({ width: 1920, height: 1080 });
  });

  it("swaps width and height on a 90-degree rotation", () => {
    const ops: Operation[] = [{ type: "rotate", degrees: 90 }];
    expect(pipelineDims(original, ops)).toEqual({ width: 1080, height: 1920 });
  });

  it("leaves dimensions unchanged for a flip", () => {
    const ops: Operation[] = [{ type: "flip", axis: "vertical" }];
    expect(pipelineDims(original, ops)).toEqual({ width: 1920, height: 1080 });
  });

  it("takes the crop dimensions, rounded", () => {
    const ops: Operation[] = [{ type: "crop", x: 10, y: 10, width: 640.4, height: 480.6 }];
    expect(pipelineDims(original, ops)).toEqual({ width: 640, height: 481 });
  });

  it("takes the resize dimensions", () => {
    const ops: Operation[] = [{ type: "resize", width: 800, height: 450 }];
    expect(pipelineDims(original, ops)).toEqual({ width: 800, height: 450 });
  });

  it("applies a sequence in order (resize then rotate swaps the resized dims)", () => {
    const ops: Operation[] = [
      { type: "resize", width: 800, height: 450 },
      { type: "rotate", degrees: -90 },
    ];
    expect(pipelineDims(original, ops)).toEqual({ width: 450, height: 800 });
  });
});
