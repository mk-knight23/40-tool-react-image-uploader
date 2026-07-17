import { describe, it, expect } from "vitest";
import { AI_CAPABILITIES, getCapabilityMeta } from "./catalog";

describe("AI_CAPABILITIES", () => {
  it("lists the seven advertised capabilities with unique ids", () => {
    expect(AI_CAPABILITIES).toHaveLength(7);
    const ids = AI_CAPABILITIES.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("marks each capability as either a stream or object mode", () => {
    for (const capability of AI_CAPABILITIES) {
      expect(["stream", "object"]).toContain(capability.mode);
      expect(capability.label).toBeTruthy();
      expect(capability.description).toBeTruthy();
    }
  });
});

describe("getCapabilityMeta", () => {
  it("returns the metadata for a known capability", () => {
    expect(getCapabilityMeta("alt-text").mode).toBe("stream");
    expect(getCapabilityMeta("tags").mode).toBe("object");
  });

  it("throws for an unknown capability id", () => {
    // @ts-expect-error deliberately passing an invalid id
    expect(() => getCapabilityMeta("nonsense")).toThrow(/Unknown AI capability/);
  });
});
