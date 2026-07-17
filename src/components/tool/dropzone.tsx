"use client";

import { useRef, useState, type DragEvent } from "react";
import { ImagePlus, Loader2 } from "lucide-react";
import { ACCEPTED_TYPES } from "@/lib/imaging/types";

interface DropzoneProps {
  onFiles: (files: File[]) => void;
  busy?: boolean;
  compact?: boolean;
}

/** Drag-drop + file-picker ingest surface (PRODUCT_SPEC §4.1). Clipboard paste
 *  is handled globally in the workspace. */
export function Dropzone({ onFiles, busy = false, compact = false }: DropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    const files = Array.from(event.dataTransfer.files).filter((f) => f.type.startsWith("image/"));
    if (files.length) onFiles(files);
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className={[
        "relative flex flex-col items-center justify-center rounded-surface border-2 border-dashed text-center transition-colors duration-[var(--motion-fast)]",
        compact ? "gap-2 p-6" : "gap-3 p-12",
        dragging ? "border-accent bg-accent-wash" : "border-line-strong",
      ].join(" ")}
    >
      {dragging ? <CropTicks /> : null}
      {busy ? (
        <Loader2 size={compact ? 20 : 28} strokeWidth={1.75} className="animate-spin text-accent" aria-hidden="true" />
      ) : (
        <ImagePlus size={compact ? 20 : 28} strokeWidth={1.75} className="text-ink-muted" aria-hidden="true" />
      )}
      <div>
        <p className={compact ? "text-sm font-medium text-ink" : "font-medium text-ink"}>
          {dragging ? "Drop to add images" : "Drop images here"}
        </p>
        {!compact ? (
          <p className="text-data mt-1 text-sm text-ink-muted">
            or paste (Ctrl/Cmd+V) · PNG · JPEG · WebP · GIF · AVIF · max 50 MB
          </p>
        ) : null}
      </div>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="rounded-control border border-line-strong px-4 py-2 text-sm font-medium text-ink hover:bg-surface-sunken"
      >
        Choose files
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_TYPES.join(",")}
        multiple
        className="sr-only"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          if (files.length) onFiles(files);
          e.target.value = "";
        }}
      />
    </div>
  );
}

/** L-shaped registration ticks in each corner (DESIGN_SYSTEM §8.3). */
function CropTicks() {
  const corners = [
    "left-2 top-2 border-l-2 border-t-2",
    "right-2 top-2 border-r-2 border-t-2",
    "bottom-2 left-2 border-b-2 border-l-2",
    "bottom-2 right-2 border-b-2 border-r-2",
  ];
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {corners.map((c) => (
        <span key={c} className={`absolute size-4 border-accent ${c}`} />
      ))}
    </div>
  );
}
