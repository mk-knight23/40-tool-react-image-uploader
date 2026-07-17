"use client";

import { useState } from "react";
import { Grid2x2 } from "lucide-react";
import { generateFaviconSet, FAVICON_PNG_SIZES } from "@/lib/imaging/favicon";
import { createZip, downloadBlob } from "@/lib/zip";
import { slugify } from "@/lib/format";
import { saveExport } from "@/lib/storage";
import { useToast } from "@/components/ui/toast";
import type { EditorController } from "../controller";
import { PanelSection } from "./field";

export function FaviconPanel({ controller }: { controller: EditorController }) {
  const { currentCanvas, imageName } = controller;
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);

  async function generate() {
    if (!currentCanvas) return;
    setBusy(true);
    try {
      const files = await generateFaviconSet(currentCanvas);
      const zipBlob = await createZip(files.map((file) => ({ name: file.name, data: file.data })));
      const name = `${slugify(imageName)}-favicons.zip`;
      await saveExport(name, zipBlob);
      downloadBlob(zipBlob, name);
      toast("Favicon set exported", { tone: "success" });
    } catch {
      toast("Could not generate favicons", { tone: "danger" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <PanelSection title="Favicon set">
      <p className="text-data text-xs text-ink-faint">
        favicon.ico (16·32·48) + {FAVICON_PNG_SIZES.join(" · ")} px PNGs + site.webmanifest
      </p>
      <button
        type="button"
        onClick={generate}
        disabled={!currentCanvas || busy}
        aria-busy={busy || undefined}
        className="mt-3 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-control border border-line-strong text-sm font-medium text-ink hover:bg-surface-sunken disabled:cursor-not-allowed disabled:opacity-45"
      >
        <Grid2x2 size={16} strokeWidth={1.75} aria-hidden="true" />
        {busy ? "Generating…" : "Generate favicon zip"}
      </button>
      <p className="mt-2 text-xs text-ink-faint">
        The image is center-cropped to a square for each icon size.
      </p>
    </PanelSection>
  );
}
