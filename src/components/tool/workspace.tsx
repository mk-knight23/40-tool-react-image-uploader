"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Undo2, Redo2, RotateCcwSquare, Package, Loader2, Settings } from "lucide-react";
import { renderPipeline, pipelineDims } from "@/lib/imaging/pipeline";
import { canEncodeAvif, decodeImage, encodeCanvas } from "@/lib/imaging/encode";
import { ingestFile, filesFromClipboard } from "@/lib/imaging/ingest";
import { FORMAT_EXT, type Operation, type OutputFormat } from "@/lib/imaging/types";
import {
  EMPTY_HISTORY,
  appliedOps,
  canRedo,
  canUndo,
  pushOp,
  redo,
  undo,
  type EditHistory,
} from "@/lib/imaging/history";
import {
  deleteImage,
  findImageByHash,
  listImages,
  logActivity,
  putImage,
  saveExport,
  updateImage,
  type StoredImage,
} from "@/lib/storage";
import { createZip, downloadBlob } from "@/lib/zip";
import { formatBytes, formatDims, slugify } from "@/lib/format";
import { getPrefs } from "@/lib/prefs";
import { track, bucketBytes } from "@/lib/analytics";
import { useToast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Dropzone } from "./dropzone";
import { CanvasStage } from "./canvas-stage";
import { ContactSheet } from "./contact-sheet";
import { TransformPanel } from "./panels/transform-panel";
import { ResizePanel } from "./panels/resize-panel";
import { ExportPanel } from "./panels/export-panel";
import { MetadataPanel } from "./panels/metadata-panel";
import { PalettePanel } from "./panels/palette-panel";
import { FaviconPanel } from "./panels/favicon-panel";
import { AiPanel } from "./panels/ai-panel";
import { FULL_CROP, type CropRect } from "./types";
import type { EditorController } from "./controller";

function centeredRect(normAspect: number | null): CropRect {
  if (normAspect === null) return { x: 0.05, y: 0.05, w: 0.9, h: 0.9 };
  let w = 1;
  let h = 1;
  if (normAspect >= 1) h = 1 / normAspect;
  else w = normAspect;
  return { x: (1 - w) / 2, y: (1 - h) / 2, w, h };
}

export function Workspace() {
  const { toast } = useToast();
  const [entries, setEntries] = useState<StoredImage[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [histories, setHistories] = useState<Record<string, EditHistory>>({});
  const [selectedBitmap, setSelectedBitmap] = useState<ImageBitmap | null>(null);
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [batch, setBatch] = useState<Set<string>>(new Set());
  const [batchBusy, setBatchBusy] = useState(false);

  // crop
  const [cropActive, setCropActive] = useState(false);
  const [cropRect, setCropRect] = useState<CropRect>(FULL_CROP);
  const [cropAspect, setCropAspect] = useState<number | null>(null);
  const [cropCircular, setCropCircular] = useState(false);

  const [format, setFormat] = useState<OutputFormat>(() => {
    try {
      return getPrefs().defaultFormat;
    } catch {
      return "webp";
    }
  });
  const [quality, setQuality] = useState(() => {
    try {
      return getPrefs().defaultQuality;
    } catch {
      return 0.82;
    }
  });
  const [background, setBackground] = useState("#FFFFFF");
  const [avifSupported, setAvifSupported] = useState(false);

  // Focus view control
  const [showAdvanced, setShowAdvanced] = useState(false);

  const bitmapCache = useRef<Map<string, ImageBitmap>>(new Map());

  const selected = entries.find((entry) => entry.id === selectedId) ?? null;
  const history = (selectedId && histories[selectedId]) || EMPTY_HISTORY;
  const ops = appliedOps(history);
  const opsKey = useMemo(() => JSON.stringify(ops), [ops]);

  /* ---- initial load (once on mount: read prefs + local library) ---- */
  useEffect(() => {
    track("tool_opened");
    canEncodeAvif().then(setAvifSupported);
    let requested: string | null = null;
    try {
      requested = sessionStorage.getItem("vv-open-image");
      if (requested) sessionStorage.removeItem("vv-open-image");
    } catch {
      requested = null;
    }
    listImages()
      .then(async (images) => {
        setEntries(images);
        const wanted = requested && images.some((img) => img.id === requested) ? requested : null;
        
        // Auto-generate a beautiful demo image if no images exist to prevent blank state
        if (images.length === 0) {
          const canvas = document.createElement("canvas");
          canvas.width = 600;
          canvas.height = 400;
          const ctx = canvas.getContext("2d");
          if (ctx) {
            const grad = ctx.createLinearGradient(0, 0, 600, 400);
            grad.addColorStop(0, "#6366f1");
            grad.addColorStop(1, "#ec4899");
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, 600, 400);
            
            ctx.fillStyle = "rgba(255, 255, 255, 0.15)";
            ctx.beginPath();
            ctx.arc(300, 200, 100, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = "#ffffff";
            ctx.font = "bold 28px sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("VisualVault Demo", 300, 200);
          }
          
          canvas.toBlob(async (blob) => {
            if (blob) {
              const file = new File([blob], "demo-gradient.png", { type: "image/png" });
              const result = await ingestFile(file, findImageByHash);
              if (result.ok) {
                await putImage(result.image);
                bitmapCache.current.set(result.image.id, result.bitmap);
                setEntries([result.image]);
                setSelectedId(result.image.id);
              }
            }
          }, "image/png");
        } else {
          setSelectedId((current) => wanted ?? current ?? images[0]?.id ?? null);
        }
      })
      .finally(() => setLoaded(true));
  }, []);

  /* ---- decode the selected image's original bitmap ---- */
  const getBitmap = useCallback(async (image: StoredImage): Promise<ImageBitmap> => {
    const cached = bitmapCache.current.get(image.id);
    if (cached) return cached;
    const bitmap = await decodeImage(image.blob);
    bitmapCache.current.set(image.id, bitmap);
    return bitmap;
  }, []);

  useEffect(() => {
    let active = true;
    if (!selected) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSelectedBitmap(null);
      return;
    }
    getBitmap(selected).then((bitmap) => {
      if (active) setSelectedBitmap(bitmap);
    });
    return () => {
      active = false;
    };
  }, [selected, getBitmap]);

  /* ---- render pipeline ---- */
  const currentCanvas = useMemo(() => {
    if (!selectedBitmap) return null;
    return renderPipeline(selectedBitmap, ops);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedBitmap, opsKey]);

  const baselineCanvas = useMemo(() => {
    if (!selectedBitmap) return null;
    return renderPipeline(selectedBitmap, []);
  }, [selectedBitmap]);

  const originalDims = selected
    ? { width: selected.width, height: selected.height }
    : { width: 0, height: 0 };
  const resultDims = selected ? pipelineDims(originalDims, ops) : { width: 0, height: 0 };

  /* ---- history helpers ---- */
  const setHistory = useCallback(
    (id: string, next: EditHistory) => {
      setHistories((current) => ({ ...current, [id]: next }));
    },
    [],
  );

  const cancelCrop = useCallback(() => {
    setCropActive(false);
    setCropRect(FULL_CROP);
    setCropAspect(null);
    setCropCircular(false);
  }, []);

  const applyOp = useCallback(
    (op: Operation) => {
      if (!selectedId) return;
      setHistory(selectedId, pushOp(history, op));
      cancelCrop();
    },
    [selectedId, history, setHistory, cancelCrop],
  );

  /* ---- ingest ---- */
  const handleFiles = useCallback(
    async (files: File[]) => {
      setBusy(true);
      let firstNewId: string | null = null;
      for (const file of files) {
        const result = await ingestFile(file, findImageByHash);
        if (!result.ok) {
          toast(`${result.fileName}: ${result.reason}`, { tone: "danger", duration: 6000 });
          continue;
        }
        await putImage(result.image);
        bitmapCache.current.set(result.image.id, result.bitmap);
        setEntries((current) => [result.image, ...current]);
        track("file_processed", { type: file.type || "unknown", size: bucketBytes(file.size) });
        await logActivity("import", `${result.image.name}`, {
          id: result.image.id,
          name: result.image.name,
        });
        if (!firstNewId) firstNewId = result.image.id;
        if (result.duplicateOf) {
          toast(`${result.image.name} is a duplicate of ${result.duplicateOf.name}`, {
            tone: "default",
          });
        }
      }
      if (firstNewId) setSelectedId(firstNewId);
      setBusy(false);
    },
    [toast],
  );

  /* ---- global paste ---- */
  useEffect(() => {
    function onPaste(event: ClipboardEvent) {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      const files = filesFromClipboard(event);
      if (files.length) {
        event.preventDefault();
        handleFiles(files);
      }
    }
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [handleFiles]);

  /* ---- keyboard undo/redo ---- */
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      const mod = event.metaKey || event.ctrlKey;
      if (!mod || event.key.toLowerCase() !== "z" || !selectedId) return;
      event.preventDefault();
      setHistories((current) => {
        const h = current[selectedId] ?? EMPTY_HISTORY;
        return { ...current, [selectedId]: event.shiftKey ? redo(h) : undo(h) };
      });
      cancelCrop();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedId, cancelCrop]);

  /* ---- deletion & favorites ---- */
  async function handleDelete(id: string) {
    const target = entries.find((entry) => entry.id === id);
    await deleteImage(id);
    bitmapCache.current.get(id)?.close();
    bitmapCache.current.delete(id);
    setEntries((current) => current.filter((entry) => entry.id !== id));
    setBatch((current) => {
      const next = new Set(current);
      next.delete(id);
      return next;
    });
    if (selectedId === id) setSelectedId((current) => (current === id ? null : current));
    await logActivity("delete", target?.name ?? id);
    toast(`Removed ${target?.name ?? "image"}`, { tone: "default" });
  }

  async function handleToggleFavorite(id: string) {
    const target = entries.find((entry) => entry.id === id);
    if (!target) return;
    const next = await updateImage(id, { favorite: !target.favorite });
    if (next) setEntries((current) => current.map((entry) => (entry.id === id ? next : entry)));
  }

  function toggleBatch(id: string) {
    setBatch((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  /* ---- controller ---- */
  const encodeCurrent = useCallback(async () => {
    if (!currentCanvas) throw new Error("No image");
    return encodeCanvas(currentCanvas, format, quality, background);
  }, [currentCanvas, format, quality, background]);

  const exportCurrent = useCallback(async () => {
    if (!selected || !currentCanvas) return;
    try {
      const blob = await encodeCanvas(currentCanvas, format, quality, background);
      const name = `${slugify(selected.name)}.${FORMAT_EXT[format]}`;
      await saveExport(name, blob);
      downloadBlob(blob, name);
      await logActivity("export", `${name} · ${formatBytes(blob.size)}`, {
        id: selected.id,
        name: selected.name,
      });
      track("result_exported", { format, size: bucketBytes(blob.size) });
      toast(`Exported ${name} · ${formatBytes(blob.size)}`, { tone: "success" });
    } catch (error) {
      toast(error instanceof Error ? error.message : "Export failed", { tone: "danger" });
    }
  }, [selected, currentCanvas, format, quality, background, toast]);

  const controller: EditorController | null = selected
    ? {
        imageName: selected.name,
        originalBlob: selected.blob,
        originalDims,
        resultDims,
        currentCanvas,
        canUndo: canUndo(history),
        canRedo: canRedo(history),
        edited: ops.length > 0,
        undo: () => {
          if (selectedId) setHistory(selectedId, undo(history));
          cancelCrop();
        },
        redo: () => {
          if (selectedId) setHistory(selectedId, redo(history));
          cancelCrop();
        },
        reset: () => {
          if (selectedId) setHistory(selectedId, EMPTY_HISTORY);
          cancelCrop();
        },
        cropActive,
        cropRect,
        cropAspect,
        cropCircular,
        beginCrop: () => {
          setCropActive(true);
          setCropRect((current) => (current.w === 1 && current.h === 1 ? centeredRect(null) : current));
        },
        cancelCrop,
        applyCrop: () => {
          applyOp({
            type: "crop",
            x: Math.round(cropRect.x * resultDims.width),
            y: Math.round(cropRect.y * resultDims.height),
            width: Math.max(1, Math.round(cropRect.w * resultDims.width)),
            height: Math.max(1, Math.round(cropRect.h * resultDims.height)),
            circular: cropCircular,
          });
        },
        setCropRect,
        selectAspect: (ratio, circular) => {
          setCropAspect(ratio);
          setCropCircular(circular);
          const na = ratio === null ? null : ratio * (resultDims.height / resultDims.width);
          setCropRect(centeredRect(na));
        },
        rotate: (degrees) => applyOp({ type: "rotate", degrees }),
        flip: (axis) => applyOp({ type: "flip", axis }),
        resize: (width, height) => applyOp({ type: "resize", width, height }),
        format,
        quality,
        background,
        avifSupported,
        setFormat,
        setQuality,
        setBackground,
        encodeCurrent,
        exportCurrent,
      }
    : null;

  async function exportBatch() {
    const ids = [...batch];
    if (ids.length === 0) return;
    setBatchBusy(true);
    try {
      const files: { name: string; data: Uint8Array }[] = [];
      for (const id of ids) {
        const image = entries.find((entry) => entry.id === id);
        if (!image) continue;
        const bitmap = await getBitmap(image);
        const canvas = renderPipeline(bitmap, appliedOps(histories[id] ?? EMPTY_HISTORY));
        const blob = await encodeCanvas(canvas, format, quality, background);
        files.push({
          name: `${slugify(image.name)}.${FORMAT_EXT[format]}`,
          data: new Uint8Array(await blob.arrayBuffer()),
        });
      }
      const zipBlob = await createZip(files);
      const name = `visualvault-batch-${files.length}.zip`;
      await saveExport(name, zipBlob);
      downloadBlob(zipBlob, name);
      await logActivity("export", `${name} · ${formatBytes(zipBlob.size)}`);
      track("result_exported", { format, count: files.length, size: bucketBytes(zipBlob.size) });
      toast(`Exported ${files.length} images · ${formatBytes(zipBlob.size)}`, { tone: "success" });
    } catch (error) {
      toast(error instanceof Error ? error.message : "Batch export failed", { tone: "danger" });
    } finally {
      setBatchBusy(false);
    }
  }

  const statusText = selected
    ? `${formatDims(resultDims.width, resultDims.height)}${ops.length ? ` · ${ops.length} edit${ops.length > 1 ? "s" : ""}` : " · original"}`
    : "";

  if (loaded && entries.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <Dropzone onFiles={handleFiles} busy={busy} />
        <p className="mt-4 text-center text-sm text-ink-muted">
          Everything happens in your browser. Nothing is uploaded.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-[100rem] flex-col gap-4 px-3 py-4 lg:px-6">
      {/* 1. Header local privacy description */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-surface p-4 rounded-xl border border-line shadow-sm">
        <div>
          <h2 className="text-lg font-semibold text-ink flex items-center gap-2">
            VisualVault Editor
            <span className="rounded-full border border-success/35 bg-success-soft px-2 py-0.5 text-3xs font-bold uppercase tracking-[0.06em] text-success">
              100% Offline
            </span>
          </h2>
          <p className="text-xs text-ink-muted">Processed entirely inside your browser. No files are uploaded to any server.</p>
        </div>
      </div>

      {/* Editor Main Grid */}
      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        {/* Left Column: Canvas Preview */}
        <div className="flex flex-col gap-4">
          <CanvasStage
            currentCanvas={currentCanvas}
            baselineCanvas={baselineCanvas}
            resultDims={resultDims}
            cropActive={cropActive}
            cropRect={cropRect}
            cropChanged={ops.length > 0}
            onCropChange={setCropRect}
            status={statusText}
          />
        </div>

        {/* Right Column: Basic controls / settings */}
        <aside className="flex flex-col gap-4">
          {controller ? (
            <div className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-5 shadow-sm">
              <h3 className="font-semibold text-sm">Quick Convert & Compress</h3>
              
              {/* Output format picker */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="format-select" className="text-xs font-semibold text-ink-muted">Target Format</label>
                <select
                  id="format-select"
                  value={format}
                  onChange={(e) => setFormat(e.target.value as OutputFormat)}
                  className="rounded-lg border border-line p-2 bg-surface text-sm w-full font-medium"
                >
                  <option value="webp">WebP (optimized)</option>
                  <option value="png">PNG (lossless)</option>
                  <option value="jpeg">JPEG (standard)</option>
                  {avifSupported && <option value="avif">AVIF (next-gen)</option>}
                </select>
              </div>

              {/* Quality slider for lossy compression formats */}
              {(format === "webp" || format === "jpeg" || format === "avif") && (
                <div className="flex flex-col gap-1.5 mt-2">
                  <div className="flex justify-between text-xs font-semibold text-ink-muted">
                    <span>Compression Quality</span>
                    <span>{Math.round(quality * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    value={Math.round(quality * 100)}
                    onChange={(e) => setQuality(parseInt(e.target.value) / 100)}
                    className="w-full h-1.5 bg-surface-sunken rounded-lg appearance-none cursor-pointer accent-accent mt-1"
                  />
                </div>
              )}

              {/* Big primary CTA Download button */}
              <Button
                variant="primary"
                onClick={() => controller.exportCurrent()}
                className="w-full justify-center mt-2 cursor-pointer"
              >
                Download processed image
              </Button>
            </div>
          ) : (
            <p className="p-4 text-sm text-ink-muted">Select an image from the list below to edit.</p>
          )}

          {/* Advanced toggle drawer */}
          {controller && (
            <div className="border-t border-line pt-4">
              <button
                type="button"
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="flex items-center gap-2 text-xs font-bold text-ink-muted hover:text-ink transition-colors cursor-pointer"
              >
                <Settings size={14} className="text-ink-muted" />
                <span>Advanced image adjustments & templates</span>
                {showAdvanced ? "▲" : "▼"}
              </button>

              {showAdvanced && (
                <div className="mt-4 flex flex-col gap-6 border border-line p-4 rounded-xl bg-surface-sunken animate-fade-in">
                  {/* History controls */}
                  <div className="flex items-center justify-between border-b border-line pb-3">
                    <span className="text-xs font-bold text-ink-muted">Actions</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => controller.undo()}
                        disabled={!controller.canUndo}
                        aria-label="Undo"
                        className="inline-flex size-8 items-center justify-center rounded border border-line-strong text-ink bg-surface hover:bg-surface-sunken disabled:opacity-40"
                      >
                        <Undo2 size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => controller.redo()}
                        disabled={!controller.canRedo}
                        aria-label="Redo"
                        className="inline-flex size-8 items-center justify-center rounded border border-line-strong text-ink bg-surface hover:bg-surface-sunken disabled:opacity-40"
                      >
                        <Redo2 size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => controller.reset()}
                        disabled={!controller.edited}
                        className="inline-flex h-8 items-center gap-1 rounded border border-line-strong px-2 text-xs font-medium text-ink bg-surface hover:bg-surface-sunken disabled:opacity-40"
                      >
                        <RotateCcwSquare size={14} /> Reset
                      </button>
                    </div>
                  </div>

                  {/* Editor Panels */}
                  <TransformPanel controller={controller} />
                  <ResizePanel controller={controller} />
                  <ExportPanel controller={controller} />
                  <MetadataPanel controller={controller} />
                  <PalettePanel controller={controller} />
                  <FaviconPanel controller={controller} />
                  <AiPanel controller={controller} />
                </div>
              )}
            </div>
          )}
        </aside>
      </div>

      {/* 3. Batch Actions and Library (Advanced mode hides recent lists/dropzones) */}
      {(showAdvanced || entries.length > 1) && (
        <div className="flex flex-col gap-3 border-t border-line pt-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-ink">Recent local images</h3>
            {batch.size > 0 && (
              <button
                type="button"
                onClick={exportBatch}
                disabled={batchBusy}
                aria-busy={batchBusy || undefined}
                className="inline-flex h-8 items-center gap-1.5 rounded border border-line-strong px-3 text-xs font-medium text-ink bg-surface hover:bg-surface-sunken disabled:opacity-45"
              >
                {batchBusy ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Package size={14} />
                )}
                Export {batch.size} as ZIP
              </button>
            )}
          </div>
          <ContactSheet
            entries={entries}
            selectedId={selectedId}
            batch={batch}
            onSelect={setSelectedId}
            onToggleBatch={toggleBatch}
            onToggleFavorite={handleToggleFavorite}
            onDelete={handleDelete}
          />
          <Dropzone onFiles={handleFiles} busy={busy} compact />
        </div>
      )}
    </div>
  );
}
