import { describe, it, expect } from "vitest";
import { paletteAsCssVariables, paletteAsJson, type PaletteColor } from "./palette";

const palette: PaletteColor[] = [
  { hex: "#112233", population: 100 },
  { hex: "#AABBCC", population: 40 },
];

describe("paletteAsCssVariables", () => {
  it("emits one numbered custom property per color inside a :root block", () => {
    const css = paletteAsCssVariables(palette);
    expect(css).toContain(":root {");
    expect(css).toContain("--palette-1: #112233;");
    expect(css).toContain("--palette-2: #AABBCC;");
  });
});

describe("paletteAsJson", () => {
  it("serializes just the hex values as a JSON array", () => {
    const json = paletteAsJson(palette);
    expect(JSON.parse(json)).toEqual(["#112233", "#AABBCC"]);
  });
});
