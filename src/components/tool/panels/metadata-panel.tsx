"use client";

import { useEffect, useState } from "react";
import { ShieldCheck, ShieldAlert } from "lucide-react";
import { detectMetadata, isMetadataClean, type MetadataSummary } from "@/lib/imaging/exif";
import type { EditorController } from "../controller";
import { PanelSection } from "./field";

export function MetadataPanel({ controller }: { controller: EditorController }) {
  const { originalBlob } = controller;
  const [summary, setSummary] = useState<MetadataSummary | null>(null);

  useEffect(() => {
    let active = true;
    detectMetadata(originalBlob)
      .then((result) => {
        if (active) setSummary(result);
      })
      .catch(() => {
        if (active) setSummary(null);
      });
    return () => {
      active = false;
    };
  }, [originalBlob]);

  const clean = summary ? isMetadataClean(summary) : true;

  const rows: { label: string; value: string }[] = summary
    ? [
        summary.make ? { label: "Camera make", value: summary.make } : null,
        summary.model ? { label: "Camera model", value: summary.model } : null,
        summary.dateTime ? { label: "Captured", value: summary.dateTime } : null,
        summary.hasGps ? { label: "GPS location", value: "present" } : null,
        summary.hasXmp ? { label: "XMP", value: "present" } : null,
        summary.hasIptc ? { label: "IPTC", value: "present" } : null,
        summary.tagCount ? { label: "EXIF tags", value: String(summary.tagCount) } : null,
      ].filter((row): row is { label: string; value: string } => row !== null)
    : [];

  return (
    <PanelSection title="Metadata">
      {summary === null ? (
        <p className="text-sm text-ink-muted">Scanning…</p>
      ) : clean ? (
        <p className="flex items-start gap-2 text-sm text-ink-muted">
          <ShieldCheck size={16} strokeWidth={1.75} className="mt-0.5 shrink-0 text-success" aria-hidden="true" />
          No EXIF, GPS, XMP, or IPTC metadata detected in the source.
        </p>
      ) : (
        <>
          <p className="flex items-start gap-2 text-sm text-ink">
            <ShieldAlert size={16} strokeWidth={1.75} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
            This image carries metadata. Exporting re-encodes through canvas, which removes all of it.
          </p>
          <dl className="text-data mt-3 space-y-1 text-sm">
            {rows.map((row) => (
              <div key={row.label} className="flex justify-between gap-2">
                <dt className="text-ink-muted">{row.label}</dt>
                <dd className="text-ink">{row.value}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
      <p className="mt-3 text-xs text-ink-faint">
        Any export from this tool is metadata-free by construction — the pixels are redrawn, the
        original file is never re-attached.
      </p>
    </PanelSection>
  );
}
