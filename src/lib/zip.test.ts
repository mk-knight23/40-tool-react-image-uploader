import { describe, it, expect } from "vitest";
import { uniqueName } from "./zip";

describe("uniqueName", () => {
  it("returns the name unchanged when unused", () => {
    const used = new Set<string>();
    expect(uniqueName(used, "photo.png")).toBe("photo.png");
    expect(used.has("photo.png")).toBe(true);
  });

  it("suffixes a counter before the extension on collision", () => {
    const used = new Set<string>(["photo.png"]);
    expect(uniqueName(used, "photo.png")).toBe("photo-2.png");
  });

  it("keeps incrementing until it finds a free name", () => {
    const used = new Set<string>(["photo.png", "photo-2.png"]);
    expect(uniqueName(used, "photo.png")).toBe("photo-3.png");
  });

  it("handles names without an extension", () => {
    const used = new Set<string>(["README"]);
    expect(uniqueName(used, "README")).toBe("README-2");
  });
});
