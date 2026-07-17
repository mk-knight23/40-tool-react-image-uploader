import type { Operation } from "./types";

/**
 * Pure canvas pipeline: replays an operation list against the ORIGINAL bitmap.
 * Undo/redo just re-renders with a shorter/longer list — deterministic outputs.
 */

function createCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  return canvas;
}

function get2d(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable");
  return ctx;
}

type Source = HTMLCanvasElement | ImageBitmap;

function sourceSize(source: Source): { width: number; height: number } {
  return { width: source.width, height: source.height };
}

function applyCrop(
  source: Source,
  x: number,
  y: number,
  width: number,
  height: number,
  circular: boolean,
): HTMLCanvasElement {
  const out = createCanvas(width, height);
  const ctx = get2d(out);
  ctx.drawImage(source, x, y, width, height, 0, 0, out.width, out.height);
  if (circular) {
    ctx.globalCompositeOperation = "destination-in";
    ctx.beginPath();
    ctx.ellipse(out.width / 2, out.height / 2, out.width / 2, out.height / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "source-over";
  }
  return out;
}

function applyRotate(source: Source, degrees: 90 | -90): HTMLCanvasElement {
  const { width, height } = sourceSize(source);
  const out = createCanvas(height, width);
  const ctx = get2d(out);
  ctx.translate(out.width / 2, out.height / 2);
  ctx.rotate((degrees * Math.PI) / 180);
  ctx.drawImage(source, -width / 2, -height / 2);
  return out;
}

function applyFlip(source: Source, axis: "horizontal" | "vertical"): HTMLCanvasElement {
  const { width, height } = sourceSize(source);
  const out = createCanvas(width, height);
  const ctx = get2d(out);
  if (axis === "horizontal") {
    ctx.translate(width, 0);
    ctx.scale(-1, 1);
  } else {
    ctx.translate(0, height);
    ctx.scale(1, -1);
  }
  ctx.drawImage(source, 0, 0);
  return out;
}

/**
 * High-quality resize: step-down by halves for large downscales to avoid the
 * blurry/aliased naive single-pass scale (PRODUCT_SPEC §4.3).
 */
function applyResize(source: Source, targetWidth: number, targetHeight: number): HTMLCanvasElement {
  let current: Source = source;
  let { width, height } = sourceSize(source);

  while (width / 2 >= targetWidth && height / 2 >= targetHeight) {
    width = Math.round(width / 2);
    height = Math.round(height / 2);
    const step = createCanvas(width, height);
    const ctx = get2d(step);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(current, 0, 0, width, height);
    current = step;
  }

  const out = createCanvas(targetWidth, targetHeight);
  const ctx = get2d(out);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(current, 0, 0, out.width, out.height);
  return out;
}

/** Replay all operations against the original bitmap. */
export function renderPipeline(original: ImageBitmap, ops: readonly Operation[]): HTMLCanvasElement {
  let current: Source = original;
  for (const op of ops) {
    switch (op.type) {
      case "crop":
        current = applyCrop(current, op.x, op.y, op.width, op.height, op.circular ?? false);
        break;
      case "rotate":
        current = applyRotate(current, op.degrees);
        break;
      case "flip":
        current = applyFlip(current, op.axis);
        break;
      case "resize":
        current = applyResize(current, op.width, op.height);
        break;
    }
  }
  if (current instanceof ImageBitmap) {
    // No ops: copy to a canvas so callers can uniformly encode/draw.
    const out = createCanvas(current.width, current.height);
    get2d(out).drawImage(current, 0, 0);
    return out;
  }
  return current;
}

/** Result dimensions after replaying ops, without rendering. */
export function pipelineDims(
  original: { width: number; height: number },
  ops: readonly Operation[],
): { width: number; height: number } {
  let { width, height } = original;
  for (const op of ops) {
    switch (op.type) {
      case "crop":
        width = Math.round(op.width);
        height = Math.round(op.height);
        break;
      case "rotate":
        [width, height] = [height, width];
        break;
      case "flip":
        break;
      case "resize":
        width = Math.round(op.width);
        height = Math.round(op.height);
        break;
    }
  }
  return { width, height };
}

/** Downscaled thumbnail canvas (longest edge ≤ maxEdge). */
export function thumbnailCanvas(source: Source, maxEdge: number): HTMLCanvasElement {
  const { width, height } = sourceSize(source);
  const scale = Math.min(1, maxEdge / Math.max(width, height));
  return applyResize(source, Math.max(1, Math.round(width * scale)), Math.max(1, Math.round(height * scale)));
}
