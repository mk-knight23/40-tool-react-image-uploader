"use client";

import { useEffect, useState } from "react";
import { Link2, Link2Off, AlertTriangle } from "lucide-react";
import { SIZE_PRESETS } from "@/lib/imaging/types";
import type { EditorController } from "../controller";
import { NumberField, PanelSection } from "./field";

export function ResizePanel({ controller }: { controller: EditorController }) {
  const { resultDims } = controller;
  const [width, setWidth] = useState(resultDims.width);
  const [height, setHeight] = useState(resultDims.height);
  const [lock, setLock] = useState(true);
  const [percent, setPercent] = useState(100);

  // Reflect external dimension changes (crop/rotate/undo) back into the inputs.
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- sync editable inputs to the new pipeline result size */
    setWidth(resultDims.width);
    setHeight(resultDims.height);
    setPercent(100);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [resultDims.width, resultDims.height]);

  const aspect = resultDims.width / resultDims.height;
  const upscaling = width > resultDims.width || height > resultDims.height;

  function changeWidth(value: number) {
    const w = Math.max(1, value);
    setWidth(w);
    if (lock) setHeight(Math.max(1, Math.round(w / aspect)));
    setPercent(Math.round((w / resultDims.width) * 100));
  }
  function changeHeight(value: number) {
    const h = Math.max(1, value);
    setHeight(h);
    if (lock) setWidth(Math.max(1, Math.round(h * aspect)));
    setPercent(Math.round((h / resultDims.height) * 100));
  }
  function changePercent(value: number) {
    const p = Math.max(1, value);
    setPercent(p);
    setWidth(Math.max(1, Math.round((resultDims.width * p) / 100)));
    setHeight(Math.max(1, Math.round((resultDims.height * p) / 100)));
  }

  const dirty = width !== resultDims.width || height !== resultDims.height;

  return (
    <PanelSection title="Resize">
      <div className="flex items-end gap-2">
        <NumberField label="Width" value={width} onChange={changeWidth} min={1} suffix="px" />
        <button
          type="button"
          onClick={() => setLock((l) => !l)}
          aria-pressed={lock}
          aria-label={lock ? "Unlock aspect ratio" : "Lock aspect ratio"}
          className="mb-0.5 inline-flex size-9 items-center justify-center rounded-control border border-line-strong text-ink hover:bg-surface-sunken"
        >
          {lock ? <Link2 size={16} strokeWidth={1.75} /> : <Link2Off size={16} strokeWidth={1.75} />}
        </button>
        <NumberField label="Height" value={height} onChange={changeHeight} min={1} suffix="px" />
      </div>

      <div className="mt-2">
        <NumberField label="Scale" value={percent} onChange={changePercent} min={1} suffix="%" />
      </div>

      {upscaling ? (
        <p className="mt-2 flex items-start gap-1.5 text-sm text-danger">
          <AlertTriangle size={16} strokeWidth={1.75} className="mt-0.5 shrink-0" aria-hidden="true" />
          Upscaling past the source resolution can look soft.
        </p>
      ) : null}

      <div className="mt-3 flex flex-wrap gap-1.5">
        {SIZE_PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => {
              setLock(false);
              controller.resize(preset.width, preset.height);
            }}
            className="text-data rounded-control border border-line-strong px-2 py-1 text-xs text-ink hover:bg-surface-sunken"
          >
            {preset.label}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => controller.resize(width, height)}
        disabled={!dirty}
        className="mt-3 inline-flex h-9 w-full items-center justify-center rounded-control bg-ink text-sm font-medium text-canvas hover:opacity-90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
      >
        Apply resize
      </button>
    </PanelSection>
  );
}
