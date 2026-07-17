"use client";

import { useState } from "react";
import { Palette, Copy } from "lucide-react";
import { extractPalette, paletteAsCssVariables, paletteAsJson, type PaletteColor } from "@/lib/imaging/palette";
import { useToast } from "@/components/ui/toast";
import type { EditorController } from "../controller";
import { PanelSection } from "./field";

export function PalettePanel({ controller }: { controller: EditorController }) {
  const { currentCanvas } = controller;
  const { toast } = useToast();
  const [palette, setPalette] = useState<PaletteColor[]>([]);

  function extract() {
    if (!currentCanvas) return;
    setPalette(extractPalette(currentCanvas, 6));
  }

  async function copy(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      toast(`Copied ${label}`, { tone: "success" });
    } catch {
      toast("Clipboard unavailable in this browser", { tone: "danger" });
    }
  }

  return (
    <PanelSection title="Color palette">
      <button
        type="button"
        onClick={extract}
        disabled={!currentCanvas}
        className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-control border border-line-strong text-sm font-medium text-ink hover:bg-surface-sunken disabled:cursor-not-allowed disabled:opacity-45"
      >
        <Palette size={16} strokeWidth={1.75} aria-hidden="true" />
        {palette.length ? "Re-extract" : "Extract palette"}
      </button>

      {palette.length ? (
        <>
          <ul className="mt-3 grid grid-cols-3 gap-2">
            {palette.map((color) => (
              <li key={color.hex}>
                <button
                  type="button"
                  onClick={() => copy(color.hex, color.hex)}
                  className="group block w-full text-left"
                >
                  <span
                    className="block h-12 w-full rounded-control border border-black/10"
                    style={{ backgroundColor: color.hex }}
                    aria-hidden="true"
                  />
                  <span className="text-data mt-1 flex items-center gap-1 text-xs text-ink-muted group-hover:text-ink">
                    <Copy size={11} strokeWidth={2} aria-hidden="true" />
                    {color.hex}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => copy(paletteAsCssVariables(palette), "CSS variables")}
              className="text-data flex-1 rounded-control border border-line-strong px-2 py-1.5 text-xs text-ink hover:bg-surface-sunken"
            >
              Copy CSS
            </button>
            <button
              type="button"
              onClick={() => copy(paletteAsJson(palette), "JSON")}
              className="text-data flex-1 rounded-control border border-line-strong px-2 py-1.5 text-xs text-ink hover:bg-surface-sunken"
            >
              Copy JSON
            </button>
          </div>
        </>
      ) : (
        <p className="mt-2 text-xs text-ink-faint">
          Extracts up to six dominant colors from the current image, locally.
        </p>
      )}
    </PanelSection>
  );
}
