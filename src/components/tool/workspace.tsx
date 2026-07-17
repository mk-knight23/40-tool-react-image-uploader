"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Undo2, Redo2, RotateCcwSquare, Package, Loader2 } from "lucide-react";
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

  // export settings
  const [format, setFormat] = useState<OutputFormat>("webp");
  const [quality, setQuality] = useState(0.82);
  const [background, setBackground] = useState("#FFFFFF");
  const [avifSupported, setAvifSupported] = useState(false);

  const bitmapCache = useRef<Map<string, ImageBitmap>>(new Map());

  const selected = entries.find((entry) => entry.id === selectedId) ?? null;
  const history = (selectedId && histories[selectedId]) || EMPTY_HISTORY;
  const ops = appliedOps(history);
  const opsKey = useMemo(() => JSON.stringify(ops), [ops]);

  /* ---- initial load (once on mount: read prefs + local library) ---- */
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- one-time hydration from localStorage + IndexedDB */
    track("tool_opened");
    const prefs = getPrefs();
    setFormat(prefs.defaultFormat);
    setQuality(prefs.defaultQuality);
    canEncodeAvif().then(setAvifSupported);
    let requested: string | null = null;
    try {
      requested = sessionStorage.getItem("vv-open-image");
      if (requested) sessionStorage.removeItem("vv-open-image");
    } catch {
      requested = null;
    }
    listImages()
      .then((images) => {
        setEntries(images);
        const wanted = requested && images.some((img) => img.id === requested) ? requested : null;
        setSelectedId((current) => wanted ?? current ?? images[0]?.id ?? null);
      })
      .finally(() => setLoaded(true));
    /* eslint-enable react-hooks/set-state-in-effect */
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
      // eslint-disable-next-line react-hooks/set-state-in-effect -- clear stale bitmap when nothing is selected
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
    // opsKey captures ops content; ops array identity changes each render.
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
    <div className="mx-auto flex max-w-[100rem] flex-col gap-4 px-3 py-4 lg:h-[calc(100vh-3.5rem)] lg:px-6">
      {/* toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => controller?.undo()}
            disabled={!controller?.canUndo}
            aria-label="Undo"
            className="inline-flex size-9 items-center justify-center rounded-control border border-line-strong text-ink hover:bg-surface-sunken disabled:opacity-40"
          >
            <Undo2 size={16} strokeWidth={1.75} />
          </button>
          <button
            type="button"
            onClick={() => controller?.redo()}
            disabled={!controller?.canRedo}
            aria-label="Redo"
            className="inline-flex size-9 items-center justify-center rounded-control border border-line-strong text-ink hover:bg-surface-sunken disabled:opacity-40"
          >
            <Redo2 size={16} strokeWidth={1.75} />
          </button>
          <button
            type="button"
            onClick={() => controller?.reset()}
            disabled={!controller?.edited}
            className="inline-flex h-9 items-center gap-1.5 rounded-control border border-line-strong px-3 text-sm font-medium text-ink hover:bg-surface-sunken disabled:opacity-40"
          >
            <RotateCcwSquare size={16} strokeWidth={1.75} aria-hidden="true" /> Reset
          </button>
        </div>
        <div className="flex items-center gap-2">
          {batch.size > 0 ? (
            <button
              type="button"
              onClick={exportBatch}
              disabled={batchBusy}
              aria-busy={batchBusy || undefined}
              className="inline-flex h-9 items-center gap-1.5 rounded-control border border-line-strong px-3 text-sm font-medium text-ink hover:bg-surface-sunken disabled:opacity-45"
            >
              {batchBusy ? (
                <Loader2 size={16} strokeWidth={2} className="animate-spin" aria-hidden="true" />
              ) : (
                <Package size={16} strokeWidth={1.75} aria-hidden="true" />
              )}
              Export {batch.size} as zip
            </button>
          ) : null}
        </div>
      </div>

      {/* editor grid */}
      <div className="grid flex-1 gap-4 lg:grid-cols-[1fr_20rem] lg:overflow-hidden">
        <div className="flex min-h-[50vh] flex-col lg:min-h-0">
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

        <aside className="flex flex-col overflow-hidden rounded-surface border border-line bg-surface lg:overflow-y-auto">
          {controller ? (
            <>
              <TransformPanel controller={controller} />
              <ResizePanel controller={controller} />
              <ExportPanel controller={controller} />
              <MetadataPanel controller={controller} />
              <PalettePanel controller={controller} />
              <FaviconPanel controller={controller} />
              <AiPanel controller={controller} />
            </>
          ) : (
            <p className="p-4 text-sm text-ink-muted">Select an image to edit.</p>
          )}
        </aside>
      </div>

      {/* contact sheet + add */}
      <div className="flex flex-col gap-3">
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
    </div>
  );
}
