"use client";

import { useEffect, useMemo } from "react";
import { Check, Trash2, Star } from "lucide-react";
import type { StoredImage } from "@/lib/storage";
import { formatBytes, formatDims } from "@/lib/format";

interface ContactSheetProps {
  entries: StoredImage[];
  selectedId: string | null;
  batch: Set<string>;
  onSelect: (id: string) => void;
  onToggleBatch: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onDelete: (id: string) => void;
}

/** Thumbnail strip — the photographer's contact sheet (DESIGN_SYSTEM §8.2). */
export function ContactSheet({
  entries,
  selectedId,
  batch,
  onSelect,
  onToggleBatch,
  onToggleFavorite,
  onDelete,
}: ContactSheetProps) {
  if (entries.length === 0) return null;
  return (
    <ul className="flex gap-3 overflow-x-auto pb-1">
      {entries.map((entry) => (
        <li key={entry.id} className="shrink-0">
          <ContactTile
            entry={entry}
            selected={entry.id === selectedId}
            batched={batch.has(entry.id)}
            onSelect={() => onSelect(entry.id)}
            onToggleBatch={() => onToggleBatch(entry.id)}
            onToggleFavorite={() => onToggleFavorite(entry.id)}
            onDelete={() => onDelete(entry.id)}
          />
        </li>
      ))}
    </ul>
  );
}

interface ContactTileProps {
  entry: StoredImage;
  selected: boolean;
  batched: boolean;
  onSelect: () => void;
  onToggleBatch: () => void;
  onToggleFavorite: () => void;
  onDelete: () => void;
}

function ContactTile({ entry, selected, batched, onSelect, onToggleBatch, onToggleFavorite, onDelete }: ContactTileProps) {
  const url = useMemo(
    () => URL.createObjectURL(entry.thumbnail ?? entry.blob),
    [entry.thumbnail, entry.blob],
  );
  useEffect(() => {
    return () => URL.revokeObjectURL(url);
  }, [url]);

  return (
    <div className="w-32">
      <div
        className={[
          "group relative aspect-[4/5] overflow-hidden rounded-frame bg-checker",
          selected ? "ring-2 ring-accent ring-offset-2 ring-offset-canvas" : "",
        ].join(" ")}
      >
        <button
          type="button"
          onClick={onSelect}
          aria-current={selected ? "true" : undefined}
          aria-label={`Edit ${entry.name}`}
          className="block h-full w-full"
        >
          {url ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={url} alt="" className="h-full w-full object-cover" />
          ) : null}
        </button>

        <button
          type="button"
          onClick={onToggleBatch}
          aria-pressed={batched}
          aria-label={batched ? `Remove ${entry.name} from export selection` : `Add ${entry.name} to export selection`}
          className={[
            "absolute left-1.5 top-1.5 flex size-6 items-center justify-center rounded-[4px] border",
            batched ? "border-accent bg-accent text-on-accent" : "border-line bg-surface/85 text-ink backdrop-blur-[8px]",
          ].join(" ")}
        >
          {batched ? <Check size={14} strokeWidth={2.5} aria-hidden="true" /> : null}
        </button>

        <div className="absolute right-1.5 top-1.5 flex gap-1 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
          <button
            type="button"
            onClick={onToggleFavorite}
            aria-pressed={entry.favorite}
            aria-label={entry.favorite ? "Unfavorite" : "Favorite"}
            className="flex size-6 items-center justify-center rounded-[4px] border border-line bg-surface/85 text-ink backdrop-blur-[8px] hover:bg-surface"
          >
            <Star size={13} strokeWidth={1.75} className={entry.favorite ? "fill-accent text-accent" : ""} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onDelete}
            aria-label={`Delete ${entry.name}`}
            className="flex size-6 items-center justify-center rounded-[4px] border border-line bg-surface/85 text-danger backdrop-blur-[8px] hover:bg-surface"
          >
            <Trash2 size={13} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        {entry.favorite ? (
          <Star size={12} strokeWidth={0} className="absolute bottom-1.5 right-1.5 fill-accent text-accent group-hover:hidden" aria-hidden="true" />
        ) : null}
      </div>
      <p className="text-data mt-1 truncate text-xs text-ink-muted" title={entry.name}>
        {entry.name}
      </p>
      <p className="text-data text-xs text-ink-faint">
        {formatDims(entry.width, entry.height)} · {formatBytes(entry.size)}
      </p>
    </div>
  );
}
