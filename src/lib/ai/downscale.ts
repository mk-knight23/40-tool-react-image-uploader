import { MAX_SEND_EDGE, SEND_JPEG_QUALITY } from "./catalog";

/**
 * Downscale a canvas to at most MAX_SEND_EDGE on its longest side and encode it
 * as a JPEG data URL. This runs BEFORE anything is sent to an AI route: it caps
 * what leaves the browser (privacy) and keeps upstream payloads small (cost).
 * Alpha is flattened onto white because JPEG has no transparency.
 */
export function canvasToDownscaledJpegDataUrl(source: HTMLCanvasElement): string {
  const longest = Math.max(source.width, source.height) || 1;
  const scale = longest > MAX_SEND_EDGE ? MAX_SEND_EDGE / longest : 1;
  const width = Math.max(1, Math.round(source.width * scale));
  const height = Math.max(1, Math.round(source.height * scale));

  const out = document.createElement("canvas");
  out.width = width;
  out.height = height;
  const ctx = out.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable");

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(source, 0, 0, width, height);

  return out.toDataURL("image/jpeg", SEND_JPEG_QUALITY);
}
