"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Star, Trash2, Pencil, Plus, X, Copy, FolderPlus } from "lucide-react";
import {
  listImages,
  listAlbums,
  createAlbum,
  deleteAlbum,
  renameAlbum,
  updateImage,
  deleteImage,
  findDuplicateGroups,
  type StoredImage,
  type Album,
} from "@/lib/storage";
import { formatBytes, formatDims, formatDate } from "@/lib/format";
import { useToast } from "@/components/ui/toast";

type Filter = "all" | "favorites" | "duplicates";
type Sort = "newest" | "largest" | "name";

export function LibraryClient() {
  const router = useRouter();
  const { toast } = useToast();
  const [images, setImages] = useState<StoredImage[]>([]);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [duplicateHashes, setDuplicateHashes] = useState<Set<string>>(new Set());
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [activeAlbum, setActiveAlbum] = useState<string | null>(null);
  const [sort, setSort] = useState<Sort>("newest");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  async function refresh() {
    const [imgs, albs, dupes] = await Promise.all([listImages(), listAlbums(), findDuplicateGroups()]);
    setImages(imgs);
    setAlbums(albs);
    setDuplicateHashes(new Set(dupes.flat().map((image) => image.hash)));
    setLoaded(true);
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial async load of the local library
    refresh();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = images.filter((image) => {
      if (filter === "favorites" && !image.favorite) return false;
      if (filter === "duplicates" && !duplicateHashes.has(image.hash)) return false;
      if (activeAlbum && !image.albumIds.includes(activeAlbum)) return false;
      if (q) {
        const haystack = `${image.name} ${image.tags.join(" ")}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
    const sorted = [...list];
    if (sort === "largest") sorted.sort((a, b) => b.size - a.size);
    else if (sort === "name") sorted.sort((a, b) => a.name.localeCompare(b.name));
    return sorted;
  }, [images, query, filter, activeAlbum, duplicateHashes, sort]);

  const selected = images.find((image) => image.id === selectedId) ?? null;

  async function toggleFavorite(image: StoredImage) {
    const next = await updateImage(image.id, { favorite: !image.favorite });
    if (next) setImages((current) => current.map((i) => (i.id === image.id ? next : i)));
  }

  async function remove(image: StoredImage) {
    await deleteImage(image.id);
    if (selectedId === image.id) setSelectedId(null);
    toast(`Removed ${image.name}`);
    refresh();
  }

  async function addTag(image: StoredImage, raw: string) {
    const tag = raw.trim().toLowerCase();
    if (!tag || image.tags.includes(tag)) return;
    const next = await updateImage(image.id, { tags: [...image.tags, tag] });
    if (next) setImages((current) => current.map((i) => (i.id === image.id ? next : i)));
  }

  async function removeTag(image: StoredImage, tag: string) {
    const next = await updateImage(image.id, { tags: image.tags.filter((t) => t !== tag) });
    if (next) setImages((current) => current.map((i) => (i.id === image.id ? next : i)));
  }

  async function toggleAlbum(image: StoredImage, albumId: string) {
    const has = image.albumIds.includes(albumId);
    const albumIds = has ? image.albumIds.filter((id) => id !== albumId) : [...image.albumIds, albumId];
    const next = await updateImage(image.id, { albumIds });
    if (next) setImages((current) => current.map((i) => (i.id === image.id ? next : i)));
  }

  async function addAlbum() {
    const name = window.prompt("Album name")?.trim();
    if (!name) return;
    await createAlbum(name);
    refresh();
  }

  async function editAlbum(album: Album) {
    const name = window.prompt("Rename album", album.name)?.trim();
    if (!name) return;
    await renameAlbum(album.id, name);
    refresh();
  }

  async function removeAlbum(album: Album) {
    await deleteAlbum(album.id);
    if (activeAlbum === album.id) setActiveAlbum(null);
    toast(`Deleted album ${album.name}`);
    refresh();
  }

  function openInTool(image: StoredImage) {
    try {
      sessionStorage.setItem("vv-open-image", image.id);
    } catch {
      /* ignore */
    }
    router.push("/tool");
  }

  if (loaded && images.length === 0) {
    return (
      <div className="rounded-surface border border-line bg-surface p-10 text-center">
        <p className="font-medium text-ink">Your library is empty</p>
        <p className="mt-1 text-sm text-ink-muted">Import images in the tool to build your library.</p>
        <button
          type="button"
          onClick={() => router.push("/tool")}
          className="mt-5 inline-flex h-11 items-center rounded-control bg-accent px-5 font-medium text-on-accent hover:bg-accent-strong"
        >
          Open the tool
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* controls */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-48">
          <Search size={16} strokeWidth={1.75} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name or tags"
            aria-label="Search library"
            className="h-10 w-full rounded-control border border-line-strong bg-surface pl-9 pr-3 text-sm text-ink"
          />
        </div>
        <div className="flex overflow-hidden rounded-control border border-line-strong">
          {(["all", "favorites", "duplicates"] as Filter[]).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              aria-pressed={filter === f}
              className={[
                "border-r border-line-strong px-3 py-2 text-sm capitalize last:border-r-0",
                filter === f ? "bg-ink text-canvas" : "text-ink hover:bg-surface-sunken",
              ].join(" ")}
            >
              {f}
            </button>
          ))}
        </div>
        <label className="text-data text-sm text-ink-muted">
          <span className="sr-only">Sort</span>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            className="h-10 rounded-control border border-line-strong bg-surface px-2 text-sm text-ink"
          >
            <option value="newest">Newest</option>
            <option value="largest">Largest</option>
            <option value="name">Name</option>
          </select>
        </label>
      </div>

      {/* album chips */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveAlbum(null)}
          aria-pressed={activeAlbum === null}
          className={[
            "rounded-full px-3 py-1 text-sm",
            activeAlbum === null ? "bg-accent-wash text-ink" : "border border-line-strong text-ink-muted hover:text-ink",
          ].join(" ")}
        >
          All images
        </button>
        {albums.map((album) => (
          <span key={album.id} className="inline-flex items-center">
            <button
              type="button"
              onClick={() => setActiveAlbum(album.id)}
              aria-pressed={activeAlbum === album.id}
              className={[
                "rounded-l-full py-1 pl-3 pr-2 text-sm",
                activeAlbum === album.id ? "bg-accent-wash text-ink" : "border border-r-0 border-line-strong text-ink-muted hover:text-ink",
              ].join(" ")}
            >
              {album.name}
            </button>
            <span className="flex">
              <button
                type="button"
                onClick={() => editAlbum(album)}
                aria-label={`Rename ${album.name}`}
                className="border border-line-strong px-1.5 py-1 text-ink-faint hover:text-ink"
              >
                <Pencil size={13} strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={() => removeAlbum(album)}
                aria-label={`Delete album ${album.name}`}
                className="rounded-r-full border border-l-0 border-line-strong px-1.5 py-1 text-ink-faint hover:text-danger"
              >
                <X size={13} strokeWidth={1.75} />
              </button>
            </span>
          </span>
        ))}
        <button
          type="button"
          onClick={addAlbum}
          className="inline-flex items-center gap-1 rounded-full border border-dashed border-line-strong px-3 py-1 text-sm text-ink-muted hover:text-ink"
        >
          <Plus size={14} strokeWidth={2} aria-hidden="true" /> New album
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_18rem]">
        {/* grid */}
        {filtered.length === 0 ? (
          <p className="rounded-surface border border-line bg-surface p-8 text-sm text-ink-muted">
            No images match these filters.
          </p>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {filtered.map((image) => (
              <li key={image.id}>
                <LibraryTile
                  image={image}
                  selected={image.id === selectedId}
                  duplicate={duplicateHashes.has(image.hash)}
                  onSelect={() => setSelectedId(image.id)}
                  onToggleFavorite={() => toggleFavorite(image)}
                />
              </li>
            ))}
          </ul>
        )}

        {/* detail */}
        {selected ? (
          <DetailPanel
            image={selected}
            albums={albums}
            onClose={() => setSelectedId(null)}
            onOpen={() => openInTool(selected)}
            onToggleFavorite={() => toggleFavorite(selected)}
            onDelete={() => remove(selected)}
            onAddTag={(tag) => addTag(selected, tag)}
            onRemoveTag={(tag) => removeTag(selected, tag)}
            onToggleAlbum={(albumId) => toggleAlbum(selected, albumId)}
            onNewAlbum={addAlbum}
          />
        ) : (
          <aside className="hidden self-start rounded-surface border border-line bg-surface p-5 text-sm text-ink-muted lg:block">
            Select an image to see details, tags, and albums.
          </aside>
        )}
      </div>
    </div>
  );
}

function useObjectUrl(blob: Blob | null): string | null {
  const url = useMemo(() => (blob ? URL.createObjectURL(blob) : null), [blob]);
  useEffect(() => {
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [url]);
  return url;
}

function LibraryTile({
  image,
  selected,
  duplicate,
  onSelect,
  onToggleFavorite,
}: {
  image: StoredImage;
  selected: boolean;
  duplicate: boolean;
  onSelect: () => void;
  onToggleFavorite: () => void;
}) {
  const url = useObjectUrl(image.thumbnail ?? image.blob);
  return (
    <div className={["group relative overflow-hidden rounded-frame bg-checker", selected ? "ring-2 ring-accent" : ""].join(" ")}>
      <button type="button" onClick={onSelect} className="block aspect-square w-full" aria-label={`Details for ${image.name}`}>
        {url ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img src={url} alt="" className="h-full w-full object-cover" />
        ) : null}
      </button>
      <button
        type="button"
        onClick={onToggleFavorite}
        aria-pressed={image.favorite}
        aria-label={image.favorite ? "Unfavorite" : "Favorite"}
        className="absolute right-1.5 top-1.5 flex size-7 items-center justify-center rounded-[4px] border border-line bg-surface/85 backdrop-blur-[8px]"
      >
        <Star size={14} strokeWidth={1.75} className={image.favorite ? "fill-accent text-accent" : "text-ink"} aria-hidden="true" />
      </button>
      {duplicate ? (
        <span className="text-data absolute left-1.5 top-1.5 inline-flex items-center gap-1 rounded-[4px] bg-scrim px-1.5 py-0.5 text-xs text-on-accent">
          <Copy size={11} strokeWidth={2} aria-hidden="true" /> dup
        </span>
      ) : null}
      <p className="text-data truncate bg-surface px-2 py-1 text-xs text-ink-muted" title={image.name}>
        {image.name}
      </p>
    </div>
  );
}

interface DetailPanelProps {
  image: StoredImage;
  albums: Album[];
  onClose: () => void;
  onOpen: () => void;
  onToggleFavorite: () => void;
  onDelete: () => void;
  onAddTag: (tag: string) => void;
  onRemoveTag: (tag: string) => void;
  onToggleAlbum: (albumId: string) => void;
  onNewAlbum: () => void;
}

function DetailPanel({
  image,
  albums,
  onClose,
  onOpen,
  onToggleFavorite,
  onDelete,
  onAddTag,
  onRemoveTag,
  onToggleAlbum,
  onNewAlbum,
}: DetailPanelProps) {
  const url = useObjectUrl(image.thumbnail ?? image.blob);
  const [tagInput, setTagInput] = useState("");

  return (
    <aside className="self-start rounded-surface border border-line bg-surface">
      <div className="relative aspect-video overflow-hidden rounded-t-surface bg-checker">
        {url ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img src={url} alt={image.name} className="h-full w-full object-contain" />
        ) : null}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close details"
          className="absolute right-2 top-2 flex size-8 items-center justify-center rounded-control border border-line bg-surface/85 text-ink backdrop-blur-[8px]"
        >
          <X size={16} strokeWidth={1.75} />
        </button>
      </div>
      <div className="space-y-4 p-4">
        <div>
          <p className="text-data truncate text-sm text-ink" title={image.name}>{image.name}</p>
          <p className="text-data text-xs text-ink-faint">
            {formatDims(image.width, image.height)} · {formatBytes(image.size)} · {formatDate(image.createdAt)}
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onOpen}
            className="inline-flex h-9 flex-1 items-center justify-center rounded-control bg-ink text-sm font-medium text-canvas hover:opacity-90"
          >
            Open in tool
          </button>
          <button
            type="button"
            onClick={onToggleFavorite}
            aria-pressed={image.favorite}
            aria-label={image.favorite ? "Unfavorite" : "Favorite"}
            className="inline-flex size-9 items-center justify-center rounded-control border border-line-strong"
          >
            <Star size={16} strokeWidth={1.75} className={image.favorite ? "fill-accent text-accent" : "text-ink"} />
          </button>
          <button
            type="button"
            onClick={onDelete}
            aria-label={`Delete ${image.name}`}
            className="inline-flex size-9 items-center justify-center rounded-control border border-line-strong text-danger"
          >
            <Trash2 size={16} strokeWidth={1.75} />
          </button>
        </div>

        <div>
          <p className="text-data text-xs text-ink-muted">Tags</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {image.tags.map((tag) => (
              <span key={tag} className="inline-flex items-center gap-1 rounded-full bg-surface-sunken px-2 py-1 text-xs text-ink">
                {tag}
                <button type="button" onClick={() => onRemoveTag(tag)} aria-label={`Remove tag ${tag}`} className="text-ink-faint hover:text-danger">
                  <X size={12} strokeWidth={2} />
                </button>
              </span>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onAddTag(tagInput);
              setTagInput("");
            }}
            className="mt-2 flex gap-2"
          >
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              placeholder="Add tag"
              aria-label="Add tag"
              className="h-9 flex-1 rounded-control border border-line-strong bg-surface px-2 text-sm text-ink"
            />
            <button type="submit" className="inline-flex size-9 items-center justify-center rounded-control border border-line-strong text-ink hover:bg-surface-sunken" aria-label="Add tag">
              <Plus size={16} strokeWidth={2} />
            </button>
          </form>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <p className="text-data text-xs text-ink-muted">Albums</p>
            <button type="button" onClick={onNewAlbum} className="inline-flex items-center gap-1 text-xs text-accent hover:underline">
              <FolderPlus size={13} strokeWidth={1.75} /> New
            </button>
          </div>
          {albums.length === 0 ? (
            <p className="mt-2 text-xs text-ink-faint">No albums yet.</p>
          ) : (
            <ul className="mt-2 space-y-1">
              {albums.map((album) => {
                const member = image.albumIds.includes(album.id);
                return (
                  <li key={album.id}>
                    <label className="flex cursor-pointer items-center gap-2 text-sm text-ink">
                      <input
                        type="checkbox"
                        checked={member}
                        onChange={() => onToggleAlbum(album.id)}
                        className="size-4 accent-[var(--vv-accent)]"
                      />
                      {album.name}
                    </label>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </aside>
  );
}
