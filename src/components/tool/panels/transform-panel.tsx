"use client";

import { RotateCcw, RotateCw, FlipHorizontal, FlipVertical, Crop, Check, X } from "lucide-react";
import { ASPECT_PRESETS } from "@/lib/imaging/types";
import type { EditorController } from "../controller";
import { NumberField, PanelSection } from "./field";

export function TransformPanel({ controller }: { controller: EditorController }) {
  const { resultDims, cropActive, cropRect, cropAspect, cropCircular } = controller;
  const px = {
    x: Math.round(cropRect.x * resultDims.width),
    y: Math.round(cropRect.y * resultDims.height),
    w: Math.round(cropRect.w * resultDims.width),
    h: Math.round(cropRect.h * resultDims.height),
  };

  function setPixel(key: "x" | "y" | "w" | "h", value: number) {
    const next = { ...cropRect };
    if (key === "x") next.x = Math.min(Math.max(value / resultDims.width, 0), 1 - next.w);
    if (key === "y") next.y = Math.min(Math.max(value / resultDims.height, 0), 1 - next.h);
    if (key === "w") next.w = Math.min(Math.max(value / resultDims.width, 0.02), 1 - next.x);
    if (key === "h") next.h = Math.min(Math.max(value / resultDims.height, 0.02), 1 - next.y);
    controller.setCropRect(next);
  }

  return (
    <>
      <PanelSection title="Crop">
        <div className="flex flex-wrap gap-1.5">
          {ASPECT_PRESETS.map((preset) => {
            const active =
              cropActive &&
              (preset.circular ? cropCircular : !cropCircular && cropAspect === preset.ratio);
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  if (!cropActive) controller.beginCrop();
                  controller.selectAspect(preset.ratio, preset.circular ?? false);
                }}
                aria-pressed={active}
                className={[
                  "rounded-control px-2.5 py-1.5 text-sm",
                  active
                    ? "bg-ink text-canvas"
                    : "border border-line-strong text-ink hover:bg-surface-sunken",
                ].join(" ")}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {cropActive ? (
          <>
            <div className="mt-3 flex gap-2">
              <NumberField label="X" value={px.x} onChange={(v) => setPixel("x", v)} min={0} suffix="px" />
              <NumberField label="Y" value={px.y} onChange={(v) => setPixel("y", v)} min={0} suffix="px" />
            </div>
            <div className="mt-2 flex gap-2">
              <NumberField label="W" value={px.w} onChange={(v) => setPixel("w", v)} min={1} suffix="px" />
              <NumberField label="H" value={px.h} onChange={(v) => setPixel("h", v)} min={1} suffix="px" />
            </div>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={controller.applyCrop}
                className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-control bg-ink text-sm font-medium text-canvas hover:opacity-90 active:scale-[0.98]"
              >
                <Check size={16} strokeWidth={2} aria-hidden="true" /> Apply crop
              </button>
              <button
                type="button"
                onClick={controller.cancelCrop}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-control border border-line-strong px-3 text-sm font-medium text-ink hover:bg-surface-sunken"
              >
                <X size={16} strokeWidth={1.75} aria-hidden="true" /> Cancel
              </button>
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={controller.beginCrop}
            className="mt-3 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-control border border-line-strong text-sm font-medium text-ink hover:bg-surface-sunken"
          >
            <Crop size={16} strokeWidth={1.75} aria-hidden="true" /> Start cropping
          </button>
        )}
      </PanelSection>

      <PanelSection title="Rotate & flip">
        <div className="grid grid-cols-2 gap-2">
          <TransformButton icon={<RotateCcw size={16} strokeWidth={1.75} />} label="Rotate left" onClick={() => controller.rotate(-90)} />
          <TransformButton icon={<RotateCw size={16} strokeWidth={1.75} />} label="Rotate right" onClick={() => controller.rotate(90)} />
          <TransformButton icon={<FlipHorizontal size={16} strokeWidth={1.75} />} label="Flip H" onClick={() => controller.flip("horizontal")} />
          <TransformButton icon={<FlipVertical size={16} strokeWidth={1.75} />} label="Flip V" onClick={() => controller.flip("vertical")} />
        </div>
      </PanelSection>
    </>
  );
}

function TransformButton({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-9 items-center justify-center gap-1.5 rounded-control border border-line-strong text-sm font-medium text-ink hover:bg-surface-sunken active:scale-[0.98]"
    >
      {icon}
      {label}
    </button>
  );
}
