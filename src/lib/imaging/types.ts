/** Non-destructive edit operations. Originals are never modified (PRODUCT_SPEC §4.9). */

export interface CropOp {
  type: "crop";
  x: number;
  y: number;
  width: number;
  height: number;
  /** Circular profile crop: square crop + transparent-corner alpha mask. */
  circular?: boolean;
}

export interface RotateOp {
  type: "rotate";
  degrees: 90 | -90;
}

export interface FlipOp {
  type: "flip";
  axis: "horizontal" | "vertical";
}

export interface ResizeOp {
  type: "resize";
  width: number;
  height: number;
}

export type Operation = CropOp | RotateOp | FlipOp | ResizeOp;

export type OutputFormat = "png" | "jpeg" | "webp" | "avif";

export const FORMAT_MIME: Record<OutputFormat, string> = {
  png: "image/png",
  jpeg: "image/jpeg",
  webp: "image/webp",
  avif: "image/avif",
};

export const FORMAT_EXT: Record<OutputFormat, string> = {
  png: "png",
  jpeg: "jpg",
  webp: "webp",
  avif: "avif",
};

/** Formats that carry a quality parameter when encoding. */
export function formatHasQuality(format: OutputFormat): boolean {
  return format !== "png";
}

/** Formats that can hold an alpha channel. */
export function formatHasAlpha(format: OutputFormat): boolean {
  return format !== "jpeg";
}

export interface AspectPreset {
  label: string;
  /** width / height; null = free */
  ratio: number | null;
  circular?: boolean;
}

export const ASPECT_PRESETS: AspectPreset[] = [
  { label: "Free", ratio: null },
  { label: "1:1", ratio: 1 },
  { label: "4:3", ratio: 4 / 3 },
  { label: "3:2", ratio: 3 / 2 },
  { label: "16:9", ratio: 16 / 9 },
  { label: "9:16", ratio: 9 / 16 },
  { label: "4:5", ratio: 4 / 5 },
  { label: "Profile ○", ratio: 1, circular: true },
];

export interface SizePreset {
  label: string;
  width: number;
  height: number;
}

export const SIZE_PRESETS: SizePreset[] = [
  { label: "IG square 1080×1080", width: 1080, height: 1080 },
  { label: "IG story 1080×1920", width: 1080, height: 1920 },
  { label: "X post 1600×900", width: 1600, height: 900 },
  { label: "YouTube thumb 1280×720", width: 1280, height: 720 },
  { label: "OG image 1200×630", width: 1200, height: 630 },
  { label: "Hero 1920×1080", width: 1920, height: 1080 },
  { label: "Thumbnail 400×400", width: 400, height: 400 },
  { label: "Profile 512×512", width: 512, height: 512 },
];

/** Accepted input MIME types (PRODUCT_SPEC §4.1). */
export const ACCEPTED_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "image/avif",
] as const;

export const MAX_FILE_BYTES = 50 * 1024 * 1024;
