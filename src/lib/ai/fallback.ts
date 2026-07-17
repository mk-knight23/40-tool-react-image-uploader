import { slugify } from "@/lib/format";

/**
 * Deterministic, non-AI filename suggestion (STANDARDS §10 labeled fallback).
 * Derived purely from the existing name and dimensions — no model involved — so
 * it always works, even with no key configured. The UI labels it as non-AI.
 */
export function deterministicFilename(
  originalName: string,
  dims: { width: number; height: number },
): string {
  return `${slugify(originalName)}-${dims.width}x${dims.height}`;
}
