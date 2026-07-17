import { FORMAT_MIME, formatHasQuality, type OutputFormat } from "./types";

let avifSupport: Promise<boolean> | null = null;

/**
 * Honest AVIF capability detection (PRODUCT_SPEC §4.5): the option only exists
 * if canvas.toBlob actually yields an image/avif blob. Browsers silently fall
 * back to PNG for unsupported types — so we check blob.type, never assume.
 */
export function canEncodeAvif(): Promise<boolean> {
  if (!avifSupport) {
    avifSupport = new Promise((resolve) => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = 2;
        canvas.height = 2;
        canvas.toBlob((blob) => resolve(blob?.type === "image/avif"), "image/avif", 0.5);
      } catch {
        resolve(false);
      }
    });
  }
  return avifSupport;
}

/**
 * Encode a canvas to a Blob. JPEG flattens transparency onto `background`
 * (default white). Throws if the browser produced a different MIME type than
 * requested — we never ship a mislabeled format.
 */
export async function encodeCanvas(
  canvas: HTMLCanvasElement,
  format: OutputFormat,
  quality: number,
  background = "#FFFFFF",
): Promise<Blob> {
  let target = canvas;
  if (format === "jpeg") {
    const flat = document.createElement("canvas");
    flat.width = canvas.width;
    flat.height = canvas.height;
    const ctx = flat.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D context unavailable");
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, flat.width, flat.height);
    ctx.drawImage(canvas, 0, 0);
    target = flat;
  }

  const mime = FORMAT_MIME[format];
  const blob = await new Promise<Blob | null>((resolve) => {
    if (formatHasQuality(format)) {
      target.toBlob(resolve, mime, quality);
    } else {
      target.toBlob(resolve, mime);
    }
  });

  if (!blob) throw new Error(`Encoding to ${format.toUpperCase()} failed`);
  if (blob.type !== mime) {
    throw new Error(`This browser cannot encode ${format.toUpperCase()}`);
  }
  return blob;
}

/** Decode a file/blob to an ImageBitmap (GIFs decode to their first frame). */
export async function decodeImage(blob: Blob): Promise<ImageBitmap> {
  try {
    return await createImageBitmap(blob);
  } catch {
    throw new Error("This file could not be decoded as an image");
  }
}
