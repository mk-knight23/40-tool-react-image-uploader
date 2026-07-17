"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { formatHasQuality, formatHasAlpha, type OutputFormat } from "@/lib/imaging/types";
import { formatBytes, percentDelta } from "@/lib/format";
import type { EditorController } from "../controller";
import { PanelSection } from "./field";

const FORMATS: OutputFormat[] = ["png", "jpeg", "webp", "avif"];

export function ExportPanel({ controller }: { controller: EditorController }) {
  const { format, quality, background, avifSupported, currentCanvas, originalBlob } = controller;
  const [size, setSize] = useState<number | null>(null);
  const [estimating, setEstimating] = useState(false);
  const [exporting, setExporting] = useState(false);

  // Debounced live output-size readout (PRODUCT_SPEC §4.4).
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- async encode side-effect drives the size readout */
    if (!currentCanvas) {
      setSize(null);
      return;
    }
    let cancelled = false;
    setEstimating(true);
    const t = setTimeout(() => {
      controller
        .encodeCurrent()
        .then((blob) => {
          if (!cancelled) setSize(blob.size);
        })
        .catch(() => {
          if (!cancelled) setSize(null);
        })
        .finally(() => {
          if (!cancelled) setEstimating(false);
        });
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
    /* eslint-enable react-hooks/set-state-in-effect */
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentCanvas, format, quality, background]);

  const qualityPct = Math.round(quality * 100);
  const sizeText = size === null ? "—" : formatBytes(size);
  const deltaText = size === null ? "" : percentDelta(originalBlob.size, size);

  async function handleExport() {
    setExporting(true);
    try {
      await controller.exportCurrent();
    } finally {
      setExporting(false);
    }
  }

  return (
    <PanelSection title="Export">
      <fieldset>
        <legend className="text-data text-xs text-ink-muted">Format</legend>
        <div className="mt-1 flex overflow-hidden rounded-control border border-line-strong">
          {FORMATS.map((f) => {
            const unavailable = f === "avif" && !avifSupported;
            const active = format === f;
            return (
              <button
                key={f}
                type="button"
                disabled={unavailable}
                aria-pressed={active}
                title={unavailable ? "This browser cannot encode AVIF" : undefined}
                onClick={() => controller.setFormat(f)}
                className={[
                  "flex-1 border-r border-line-strong px-2 py-1.5 text-xs font-medium uppercase last:border-r-0",
                  active ? "bg-ink text-canvas" : "text-ink hover:bg-surface-sunken",
                  unavailable ? "cursor-not-allowed opacity-40" : "",
                ].join(" ")}
              >
                {f}
              </button>
            );
          })}
        </div>
      </fieldset>

      {formatHasQuality(format) ? (
        <div className="mt-3">
          <label htmlFor="quality" className="text-data flex justify-between text-xs text-ink-muted">
            <span>Quality</span>
            <span>{qualityPct}%</span>
          </label>
          <input
            id="quality"
            type="range"
            min={1}
            max={100}
            value={qualityPct}
            aria-valuetext={`${qualityPct} percent, about ${sizeText}`}
            onChange={(e) => controller.setQuality(Number(e.target.value) / 100)}
            className="mt-2 w-full accent-[var(--vv-accent)]"
          />
        </div>
      ) : null}

      {!formatHasAlpha(format) ? (
        <div className="mt-3 flex items-center justify-between gap-2">
          <label htmlFor="bg" className="text-data text-xs text-ink-muted">
            Background (flatten transparency)
          </label>
          <input
            id="bg"
            type="color"
            value={background}
            onChange={(e) => controller.setBackground(e.target.value)}
            className="h-8 w-12 rounded-control border border-line-strong bg-surface"
          />
        </div>
      ) : null}

      <div className="text-data mt-4 rounded-control bg-surface-sunken p-3 text-sm">
        <div className="flex justify-between text-ink-muted">
          <span>Original</span>
          <span>{formatBytes(originalBlob.size)}</span>
        </div>
        <div className="mt-1 flex justify-between font-medium text-ink">
          <span>Output {estimating ? "…" : ""}</span>
          <span>
            {sizeText} {deltaText ? <span className="text-ink-muted">({deltaText})</span> : null}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={handleExport}
        disabled={exporting || !currentCanvas}
        aria-busy={exporting || undefined}
        className="mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-control bg-accent font-medium text-on-accent hover:bg-accent-strong active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
      >
        <Download size={18} strokeWidth={1.75} aria-hidden="true" />
        {exporting ? "Exporting…" : "Download"}
      </button>
    </PanelSection>
  );
}
