/**
 * Local color palette extraction via median-cut quantization — fully
 * deterministic (stable across runs, PRODUCT_SPEC §4.11). Runs on a ≤96px
 * downscale of the image (≤9,216 samples), so it completes in a few
 * milliseconds without needing a worker thread.
 */

import { thumbnailCanvas } from "./pipeline";

export interface PaletteColor {
  hex: string;
  population: number;
}

type Pixel = [number, number, number];

const SAMPLE_EDGE = 96;
const ALPHA_THRESHOLD = 128;

export function extractPalette(
  source: HTMLCanvasElement | ImageBitmap,
  colorCount = 6,
): PaletteColor[] {
  const sample = thumbnailCanvas(source, SAMPLE_EDGE);
  const ctx = sample.getContext("2d");
  if (!ctx) return [];
  const { data } = ctx.getImageData(0, 0, sample.width, sample.height);

  const pixels: Pixel[] = [];
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] >= ALPHA_THRESHOLD) {
      pixels.push([data[i], data[i + 1], data[i + 2]]);
    }
  }
  if (pixels.length === 0) return [];

  const buckets = medianCut([pixels], colorCount);
  const colors = buckets
    .filter((bucket) => bucket.length > 0)
    .map((bucket) => {
      let r = 0;
      let g = 0;
      let b = 0;
      for (const p of bucket) {
        r += p[0];
        g += p[1];
        b += p[2];
      }
      const n = bucket.length;
      return {
        hex: rgbToHex(Math.round(r / n), Math.round(g / n), Math.round(b / n)),
        population: n,
      };
    });

  // Deterministic order: by population desc, then hex for ties.
  return colors.sort((a, b) => b.population - a.population || a.hex.localeCompare(b.hex));
}

function medianCut(buckets: Pixel[][], target: number): Pixel[][] {
  while (buckets.length < target) {
    let widestIndex = -1;
    let widestRange = -1;
    let widestChannel = 0;

    buckets.forEach((bucket, index) => {
      if (bucket.length < 2) return;
      for (let channel = 0; channel < 3; channel++) {
        let min = 255;
        let max = 0;
        for (const p of bucket) {
          if (p[channel] < min) min = p[channel];
          if (p[channel] > max) max = p[channel];
        }
        const range = max - min;
        if (range > widestRange) {
          widestRange = range;
          widestIndex = index;
          widestChannel = channel;
        }
      }
    });

    if (widestIndex === -1 || widestRange === 0) break;

    const bucket = buckets[widestIndex];
    const sorted = [...bucket].sort(
      (a, b) => a[widestChannel] - b[widestChannel] || a[0] - b[0] || a[1] - b[1] || a[2] - b[2],
    );
    const mid = Math.floor(sorted.length / 2);
    const next = [...buckets];
    next.splice(widestIndex, 1, sorted.slice(0, mid), sorted.slice(mid));
    buckets = next;
  }
  return buckets;
}

function rgbToHex(r: number, g: number, b: number): string {
  const part = (v: number) => v.toString(16).padStart(2, "0").toUpperCase();
  return `#${part(r)}${part(g)}${part(b)}`;
}

export function paletteAsCssVariables(palette: PaletteColor[]): string {
  const lines = palette.map((color, i) => `  --palette-${i + 1}: ${color.hex};`);
  return `:root {\n${lines.join("\n")}\n}`;
}

export function paletteAsJson(palette: PaletteColor[]): string {
  return JSON.stringify(palette.map((c) => c.hex), null, 2);
}
