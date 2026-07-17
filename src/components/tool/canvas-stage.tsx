"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { SplitSquareHorizontal } from "lucide-react";
import type { CropRect } from "./types";

interface CanvasStageProps {
  currentCanvas: HTMLCanvasElement | null;
  baselineCanvas: HTMLCanvasElement | null;
  resultDims: { width: number; height: number };
  cropActive: boolean;
  cropRect: CropRect;
  cropChanged: boolean;
  onCropChange: (rect: CropRect) => void;
  status: string;
}

type Handle = "move" | "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";

const MIN_SIZE = 0.05;

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function CanvasStage({
  currentCanvas,
  baselineCanvas,
  resultDims,
  cropActive,
  cropRect,
  cropChanged,
  onCropChange,
  status,
}: CanvasStageProps) {
  const displayRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const [compare, setCompare] = useState(false);
  const [divider, setDivider] = useState(0.5);

  const canCompare = cropChanged && !cropActive && baselineCanvas !== null;
  const showCompare = compare && canCompare;

  // Paint the display canvas (compare-aware). Redraws on divider drag too.
  const paint = useCallback(() => {
    const display = displayRef.current;
    if (!display || !currentCanvas) return;
    display.width = currentCanvas.width;
    display.height = currentCanvas.height;
    const ctx = display.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, display.width, display.height);
    if (showCompare && baselineCanvas) {
      ctx.drawImage(baselineCanvas, 0, 0, display.width, display.height);
      const splitX = Math.round(divider * display.width);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, splitX, display.height);
      ctx.clip();
      ctx.drawImage(currentCanvas, 0, 0);
      ctx.restore();
    } else {
      ctx.drawImage(currentCanvas, 0, 0);
    }
  }, [currentCanvas, baselineCanvas, showCompare, divider]);

  useEffect(() => {
    paint();
  }, [paint]);

  /* ---- crop pointer handling ---- */
  function pointerToNorm(clientX: number, clientY: number): { x: number; y: number } {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return { x: 0, y: 0 };
    return {
      x: clamp01((clientX - rect.left) / rect.width),
      y: clamp01((clientY - rect.top) / rect.height),
    };
  }

  function startCropDrag(event: ReactPointerEvent, handle: Handle) {
    event.preventDefault();
    event.stopPropagation();
    const startRect = { ...cropRect };
    const start = pointerToNorm(event.clientX, event.clientY);
    (event.target as Element).setPointerCapture?.(event.pointerId);

    function onMove(moveEvent: PointerEvent) {
      const p = pointerToNorm(moveEvent.clientX, moveEvent.clientY);
      const dx = p.x - start.x;
      const dy = p.y - start.y;
      onCropChange(applyHandle(startRect, handle, dx, dy));
    }
    function onUp() {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    }
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  }

  function onCropKey(event: React.KeyboardEvent) {
    const stepPx = event.shiftKey ? 10 : 1;
    const stepX = stepPx / resultDims.width;
    const stepY = stepPx / resultDims.height;
    let handled = true;
    const next = { ...cropRect };
    switch (event.key) {
      case "ArrowLeft":
        next.x = clamp01(next.x - stepX);
        break;
      case "ArrowRight":
        next.x = clamp01(Math.min(next.x + stepX, 1 - next.w));
        break;
      case "ArrowUp":
        next.y = clamp01(next.y - stepY);
        break;
      case "ArrowDown":
        next.y = clamp01(Math.min(next.y + stepY, 1 - next.h));
        break;
      default:
        handled = false;
    }
    if (handled) {
      event.preventDefault();
      onCropChange(next);
    }
  }

  return (
    <div className="flex h-full flex-col">
      <div className="relative flex flex-1 items-center justify-center overflow-auto rounded-surface bg-checker p-4 sm:p-8">
        {currentCanvas ? (
          <div ref={frameRef} className="relative inline-block max-w-full leading-none shadow-1">
            <canvas
              ref={displayRef}
              className="block h-auto max-h-[65vh] w-auto max-w-full rounded-frame"
              style={{ imageRendering: "auto" }}
              aria-label="Edited image preview"
            />
            {cropActive ? (
              <CropOverlay rect={cropRect} onStart={startCropDrag} onKey={onCropKey} />
            ) : null}
            {showCompare ? <Divider value={divider} onChange={setDivider} frameRef={frameRef} /> : null}
          </div>
        ) : (
          <p className="text-sm text-ink-muted">No image selected.</p>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <p className="text-data text-sm text-ink-muted" role="status" aria-live="polite">
          {status}
        </p>
        <button
          type="button"
          onClick={() => setCompare((c) => !c)}
          disabled={!canCompare}
          aria-pressed={showCompare}
          className="inline-flex h-9 items-center gap-2 rounded-control border border-line-strong px-3 text-sm font-medium text-ink hover:bg-surface-sunken disabled:cursor-not-allowed disabled:opacity-45"
        >
          <SplitSquareHorizontal size={16} strokeWidth={1.75} aria-hidden="true" />
          {showCompare ? "Comparing" : "Before / after"}
        </button>
      </div>
    </div>
  );
}

function applyHandle(rect: CropRect, handle: Handle, dx: number, dy: number): CropRect {
  let { x, y, w, h } = rect;
  if (handle === "move") {
    x = clamp01(Math.min(x + dx, 1 - w));
    y = clamp01(Math.min(y + dy, 1 - h));
    return { x, y, w, h };
  }
  const right = x + w;
  const bottom = y + h;
  if (handle.includes("w")) {
    const nx = clamp01(Math.min(x + dx, right - MIN_SIZE));
    w = right - nx;
    x = nx;
  }
  if (handle.includes("e")) {
    w = Math.max(MIN_SIZE, Math.min(w + dx, 1 - x));
  }
  if (handle.includes("n")) {
    const ny = clamp01(Math.min(y + dy, bottom - MIN_SIZE));
    h = bottom - ny;
    y = ny;
  }
  if (handle.includes("s")) {
    h = Math.max(MIN_SIZE, Math.min(h + dy, 1 - y));
  }
  return { x, y, w, h };
}

interface CropOverlayProps {
  rect: CropRect;
  onStart: (event: ReactPointerEvent, handle: Handle) => void;
  onKey: (event: React.KeyboardEvent) => void;
}

function CropOverlay({ rect, onStart, onKey }: CropOverlayProps) {
  const handles: { id: Handle; className: string }[] = [
    { id: "nw", className: "left-0 top-0 -translate-x-1/2 -translate-y-1/2 cursor-nwse-resize" },
    { id: "n", className: "left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 cursor-ns-resize" },
    { id: "ne", className: "right-0 top-0 translate-x-1/2 -translate-y-1/2 cursor-nesw-resize" },
    { id: "e", className: "right-0 top-1/2 translate-x-1/2 -translate-y-1/2 cursor-ew-resize" },
    { id: "se", className: "bottom-0 right-0 translate-x-1/2 translate-y-1/2 cursor-nwse-resize" },
    { id: "s", className: "bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 cursor-ns-resize" },
    { id: "sw", className: "bottom-0 left-0 -translate-x-1/2 translate-y-1/2 cursor-nesw-resize" },
    { id: "w", className: "left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize" },
  ];
  return (
    <>
      {/* dimmed area outside the crop */}
      <div className="pointer-events-none absolute inset-0" style={{ boxShadow: "0 0 0 9999px rgb(0 0 0 / 0.45)", clipPath: `inset(${rect.y * 100}% ${(1 - rect.x - rect.w) * 100}% ${(1 - rect.y - rect.h) * 100}% ${rect.x * 100}%)` }} aria-hidden="true" />
      <div
        role="group"
        aria-label="Crop selection. Use arrow keys to move; Shift for larger steps. Numeric inputs are in the crop panel."
        tabIndex={0}
        onKeyDown={onKey}
        onPointerDown={(e) => onStart(e, "move")}
        className="absolute cursor-move border border-accent"
        style={{
          left: `${rect.x * 100}%`,
          top: `${rect.y * 100}%`,
          width: `${rect.w * 100}%`,
          height: `${rect.h * 100}%`,
        }}
      >
        {/* rule-of-thirds grid */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute left-1/3 top-0 h-full w-px bg-accent/40" />
          <div className="absolute left-2/3 top-0 h-full w-px bg-accent/40" />
          <div className="absolute left-0 top-1/3 h-px w-full bg-accent/40" />
          <div className="absolute left-0 top-2/3 h-px w-full bg-accent/40" />
        </div>
        {handles.map((handle) => (
          <span
            key={handle.id}
            onPointerDown={(e) => onStart(e, handle.id)}
            className={`absolute size-3 rounded-[1px] border border-canvas bg-accent ${handle.className}`}
          >
            <span className="absolute -inset-2" />
          </span>
        ))}
      </div>
    </>
  );
}

interface DividerProps {
  value: number;
  onChange: (value: number) => void;
  frameRef: React.RefObject<HTMLDivElement | null>;
}

function Divider({ value, onChange, frameRef }: DividerProps) {
  function start(event: ReactPointerEvent) {
    event.preventDefault();
    function move(moveEvent: PointerEvent) {
      const rect = frameRef.current?.getBoundingClientRect();
      if (!rect || rect.width === 0) return;
      onChange(clamp01((moveEvent.clientX - rect.left) / rect.width));
    }
    function up() {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    }
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  }

  function onKey(event: React.KeyboardEvent) {
    if (event.key === "ArrowLeft") onChange(clamp01(value - 0.02));
    else if (event.key === "ArrowRight") onChange(clamp01(value + 0.02));
    else if (event.key === "Home") onChange(0);
    else if (event.key === "End") onChange(1);
    else return;
    event.preventDefault();
  }

  return (
    <>
      <span className="text-data pointer-events-none absolute left-2 top-2 rounded-control bg-scrim px-2 py-0.5 text-xs text-on-accent">
        Before
      </span>
      <span className="text-data pointer-events-none absolute right-2 top-2 rounded-control bg-scrim px-2 py-0.5 text-xs text-on-accent">
        After
      </span>
      <div
        role="slider"
        aria-label="Before and after comparison"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(value * 100)}
        aria-valuetext={`${Math.round(value * 100)}% after`}
        tabIndex={0}
        onPointerDown={start}
        onKeyDown={onKey}
        className="absolute top-0 h-full w-1 -translate-x-1/2 cursor-ew-resize bg-accent"
        style={{ left: `${value * 100}%` }}
      >
        <span className="absolute left-1/2 top-1/2 flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-surface/85 shadow-2 backdrop-blur-[12px]">
          <SplitSquareHorizontal size={18} strokeWidth={1.75} className="text-accent" aria-hidden="true" />
        </span>
      </div>
    </>
  );
}
