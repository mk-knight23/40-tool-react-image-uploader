import type { OutputFormat } from "@/lib/imaging/types";
import type { CropRect } from "./types";

/** The editing surface exposed by the workspace to its control panels. */
export interface EditorController {
  imageName: string;
  originalBlob: Blob;
  originalDims: { width: number; height: number };
  resultDims: { width: number; height: number };
  currentCanvas: HTMLCanvasElement | null;

  /* history */
  canUndo: boolean;
  canRedo: boolean;
  edited: boolean;
  undo: () => void;
  redo: () => void;
  reset: () => void;

  /* crop */
  cropActive: boolean;
  cropRect: CropRect;
  cropAspect: number | null;
  cropCircular: boolean;
  beginCrop: () => void;
  cancelCrop: () => void;
  applyCrop: () => void;
  setCropRect: (rect: CropRect) => void;
  selectAspect: (ratio: number | null, circular: boolean) => void;

  /* transforms */
  rotate: (degrees: 90 | -90) => void;
  flip: (axis: "horizontal" | "vertical") => void;
  resize: (width: number, height: number) => void;

  /* export */
  format: OutputFormat;
  quality: number;
  background: string;
  avifSupported: boolean;
  setFormat: (format: OutputFormat) => void;
  setQuality: (quality: number) => void;
  setBackground: (color: string) => void;
  encodeCurrent: () => Promise<Blob>;
  exportCurrent: () => Promise<void>;
}
