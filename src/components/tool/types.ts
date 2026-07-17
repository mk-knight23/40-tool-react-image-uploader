import type { EditHistory } from "@/lib/imaging/history";
import type { StoredImage } from "@/lib/storage";

/** A library image loaded into the editing session. */
export interface WorkImage {
  stored: StoredImage;
  history: EditHistory;
}

/** Normalized crop rectangle (0..1) relative to the current pipeline result. */
export interface CropRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const FULL_CROP: CropRect = { x: 0, y: 0, w: 1, h: 1 };
