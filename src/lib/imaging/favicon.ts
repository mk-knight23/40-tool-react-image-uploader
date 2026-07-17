/**
 * Favicon set generator (PRODUCT_SPEC §4.7): multi-size PNGs + a valid
 * multi-image .ico (PNG-payload entries, supported since Windows Vista and by
 * every browser) + a ready site.webmanifest snippet.
 */

import { encodeCanvas } from "./encode";

export const FAVICON_PNG_SIZES = [16, 32, 48, 180, 192, 512] as const;
const ICO_SIZES = [16, 32, 48] as const;

export interface FaviconFile {
  name: string;
  data: Uint8Array;
}

function centerSquareCanvas(source: HTMLCanvasElement | ImageBitmap, size: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  const edge = Math.min(source.width, source.height);
  const sx = (source.width - edge) / 2;
  const sy = (source.height - edge) / 2;
  ctx.drawImage(source, sx, sy, edge, edge, 0, 0, size, size);
  return canvas;
}

async function pngBytes(source: HTMLCanvasElement | ImageBitmap, size: number): Promise<Uint8Array> {
  const blob = await encodeCanvas(centerSquareCanvas(source, size), "png", 1);
  return new Uint8Array(await blob.arrayBuffer());
}

/** Build a multi-image ICO container with PNG-encoded entries. */
export function buildIco(entries: { size: number; png: Uint8Array }[]): Uint8Array {
  const HEADER_SIZE = 6;
  const ENTRY_SIZE = 16;
  const totalDataSize = entries.reduce((sum, e) => sum + e.png.length, 0);
  const out = new Uint8Array(HEADER_SIZE + ENTRY_SIZE * entries.length + totalDataSize);
  const view = new DataView(out.buffer);

  view.setUint16(0, 0, true); // reserved
  view.setUint16(2, 1, true); // type: icon
  view.setUint16(4, entries.length, true);

  let dataOffset = HEADER_SIZE + ENTRY_SIZE * entries.length;
  entries.forEach((entry, index) => {
    const entryOffset = HEADER_SIZE + index * ENTRY_SIZE;
    out[entryOffset] = entry.size >= 256 ? 0 : entry.size; // width (0 = 256)
    out[entryOffset + 1] = entry.size >= 256 ? 0 : entry.size; // height
    out[entryOffset + 2] = 0; // palette colors
    out[entryOffset + 3] = 0; // reserved
    view.setUint16(entryOffset + 4, 1, true); // color planes
    view.setUint16(entryOffset + 6, 32, true); // bits per pixel
    view.setUint32(entryOffset + 8, entry.png.length, true);
    view.setUint32(entryOffset + 12, dataOffset, true);
    out.set(entry.png, dataOffset);
    dataOffset += entry.png.length;
  });

  return out;
}

const WEBMANIFEST_SNIPPET = `{
  "name": "Your app",
  "short_name": "App",
  "icons": [
    { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png" }
  ],
  "theme_color": "#ffffff",
  "background_color": "#ffffff",
  "display": "standalone"
}
`;

const PNG_NAMES: Record<number, string> = {
  16: "favicon-16x16.png",
  32: "favicon-32x32.png",
  48: "favicon-48x48.png",
  180: "apple-touch-icon.png",
  192: "icon-192.png",
  512: "icon-512.png",
};

/** Generate the full favicon file set, ready to zip. */
export async function generateFaviconSet(
  source: HTMLCanvasElement | ImageBitmap,
): Promise<FaviconFile[]> {
  const files: FaviconFile[] = [];
  const icoEntries: { size: number; png: Uint8Array }[] = [];

  for (const size of FAVICON_PNG_SIZES) {
    const png = await pngBytes(source, size);
    files.push({ name: PNG_NAMES[size], data: png });
    if ((ICO_SIZES as readonly number[]).includes(size)) {
      icoEntries.push({ size, png });
    }
  }

  files.unshift({ name: "favicon.ico", data: buildIco(icoEntries) });
  files.push({ name: "site.webmanifest", data: new TextEncoder().encode(WEBMANIFEST_SNIPPET) });
  return files;
}
