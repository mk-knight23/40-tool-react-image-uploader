import { describe, it, expect } from "vitest";
import { CAPABILITIES } from "./capabilities";
import { AI_CAPABILITIES } from "./catalog";

describe("CAPABILITIES registry", () => {
  it("defines one entry for every advertised capability", () => {
    for (const meta of AI_CAPABILITIES) {
      expect(CAPABILITIES[meta.id]).toBeDefined();
      expect(CAPABILITIES[meta.id].mode).toBe(meta.mode);
    }
  });

  it("gives every capability a schema, a tier, and a system prompt with the honesty rule", () => {
    for (const capability of Object.values(CAPABILITIES)) {
      expect(capability.schema).toBeDefined();
      expect(["fast", "quality"]).toContain(capability.tier);
      expect(capability.system).toContain("Only describe what is actually visible");
    }
  });

  it("attaches an output schema to object-mode capabilities only", () => {
    expect("outputSchema" in CAPABILITIES.tags).toBe(true);
    expect("outputSchema" in CAPABILITIES["alt-text"]).toBe(false);
  });
});

describe("prompt builders", () => {
  const image = "data:image/jpeg;base64,AAAA";

  it("builds the alt-text prompt and appends user context when present", () => {
    expect(CAPABILITIES["alt-text"].prompt({ image })).toContain("alt text");
    const withCtx = CAPABILITIES["alt-text"].prompt({ image, context: "a red bike" });
    expect(withCtx).toContain("Extra context from the user: a red bike");
  });

  it("weaves tone into the caption prompt", () => {
    expect(CAPABILITIES.caption.prompt({ image, tone: "playful" })).toContain("playful tone");
  });

  it("includes product name and category in the marketplace prompt", () => {
    const prompt = CAPABILITIES.marketplace.prompt({
      image,
      productName: "Leather wallet",
      category: "Accessories",
    });
    expect(prompt).toContain("Leather wallet");
    expect(prompt).toContain("Accessories");
  });

  it("names the target platform in the social prompt", () => {
    expect(CAPABILITIES.social.prompt({ image, platform: "linkedin" })).toContain("linkedin");
  });
});
