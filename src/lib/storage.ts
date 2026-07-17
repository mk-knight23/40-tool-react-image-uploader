/**
 * Typed IndexedDB storage module — the ONLY image store (STANDARDS §1).
 * Originals are kept byte-identical; edits live as operation lists in session
 * state and exports. Everything here is client-side only.
 */

import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import { getPrefs } from "@/lib/prefs";

export interface StoredImage {
  id: string;
  name: string;
  type: string;
  size: number;
  width: number;
  height: number;
  hash: string;
  createdAt: number;
  updatedAt: number;
  /** Original bytes, untouched. */
  blob: Blob;
  /** Small preview (longest edge ≤ 320px), regenerable. */
  thumbnail: Blob | null;
  tags: string[];
  favorite: boolean;
  albumIds: string[];
}

export interface Album {
  id: string;
  name: string;
  createdAt: number;
}

export interface ActivityEntry {
  id: string;
  at: number;
  action: string;
  detail: string;
  imageId?: string;
  imageName?: string;
}

export interface ExportRecord {
  id: string;
  at: number;
  name: string;
  type: string;
  size: number;
  blob: Blob;
}

export interface StorageUsage {
  imageCount: number;
  imageBytes: number;
  exportCount: number;
  exportBytes: number;
  perAlbum: { album: Album; count: number; bytes: number }[];
  unfiled: { count: number; bytes: number };
  estimate: { usage?: number; quota?: number } | null;
}

interface VVSchema extends DBSchema {
  images: {
    key: string;
    value: StoredImage;
    indexes: { "by-hash": string; "by-createdAt": number };
  };
  albums: { key: string; value: Album };
  activity: { key: string; value: ActivityEntry; indexes: { "by-at": number } };
  exports: { key: string; value: ExportRecord; indexes: { "by-at": number } };
}

const DB_NAME = "mk-visualvault";
const DB_VERSION = 1;
const ACTIVITY_CAP = 500;

let dbPromise: Promise<IDBPDatabase<VVSchema>> | null = null;

function getDb(): Promise<IDBPDatabase<VVSchema>> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("IndexedDB is only available in the browser"));
  }
  dbPromise ??= openDB<VVSchema>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      const images = db.createObjectStore("images", { keyPath: "id" });
      images.createIndex("by-hash", "hash");
      images.createIndex("by-createdAt", "createdAt");
      db.createObjectStore("albums", { keyPath: "id" });
      const activity = db.createObjectStore("activity", { keyPath: "id" });
      activity.createIndex("by-at", "at");
      const exports = db.createObjectStore("exports", { keyPath: "id" });
      exports.createIndex("by-at", "at");
    },
  });
  return dbPromise;
}

export function newId(): string {
  return crypto.randomUUID();
}

/* ---------- Images ---------- */

export async function putImage(image: StoredImage): Promise<void> {
  const db = await getDb();
  await db.put("images", image);
}

export async function getImage(id: string): Promise<StoredImage | undefined> {
  const db = await getDb();
  return db.get("images", id);
}

export async function listImages(): Promise<StoredImage[]> {
  const db = await getDb();
  const all = await db.getAllFromIndex("images", "by-createdAt");
  return all.reverse();
}

export async function findImageByHash(hash: string): Promise<StoredImage | undefined> {
  const db = await getDb();
  return db.getFromIndex("images", "by-hash", hash);
}

export async function updateImage(
  id: string,
  update: Partial<Pick<StoredImage, "name" | "tags" | "favorite" | "albumIds">>,
): Promise<StoredImage | undefined> {
  const db = await getDb();
  const existing = await db.get("images", id);
  if (!existing) return undefined;
  const next: StoredImage = { ...existing, ...update, updatedAt: Date.now() };
  await db.put("images", next);
  return next;
}

export async function deleteImage(id: string): Promise<void> {
  const db = await getDb();
  await db.delete("images", id);
}

/** All images sharing a content hash with at least one other image. */
export async function findDuplicateGroups(): Promise<StoredImage[][]> {
  const images = await listImages();
  const byHash = new Map<string, StoredImage[]>();
  for (const image of images) {
    const group = byHash.get(image.hash) ?? [];
    byHash.set(image.hash, [...group, image]);
  }
  return [...byHash.values()].filter((group) => group.length > 1);
}

/* ---------- Albums ---------- */

export async function createAlbum(name: string): Promise<Album> {
  const db = await getDb();
  const album: Album = { id: newId(), name, createdAt: Date.now() };
  await db.put("albums", album);
  return album;
}

export async function renameAlbum(id: string, name: string): Promise<void> {
  const db = await getDb();
  const album = await db.get("albums", id);
  if (!album) return;
  await db.put("albums", { ...album, name });
}

export async function deleteAlbum(id: string): Promise<void> {
  const db = await getDb();
  await db.delete("albums", id);
  // Detach the album from images that referenced it.
  const images = await db.getAll("images");
  const tx = db.transaction("images", "readwrite");
  await Promise.all(
    images
      .filter((image) => image.albumIds.includes(id))
      .map((image) =>
        tx.store.put({ ...image, albumIds: image.albumIds.filter((a) => a !== id) }),
      ),
  );
  await tx.done;
}

export async function listAlbums(): Promise<Album[]> {
  const db = await getDb();
  const albums = await db.getAll("albums");
  return albums.sort((a, b) => a.createdAt - b.createdAt);
}

/* ---------- Activity log ---------- */

export async function logActivity(
  action: string,
  detail: string,
  image?: { id: string; name: string },
): Promise<void> {
  if (!getPrefs().historyEnabled) return;
  const db = await getDb();
  await db.put("activity", {
    id: newId(),
    at: Date.now(),
    action,
    detail,
    imageId: image?.id,
    imageName: image?.name,
  });
  // Cap the log so it can't grow without bound.
  const count = await db.count("activity");
  if (count > ACTIVITY_CAP) {
    const oldest = await db.getAllKeysFromIndex("activity", "by-at", null, count - ACTIVITY_CAP);
    const tx = db.transaction("activity", "readwrite");
    await Promise.all(oldest.map((key) => tx.store.delete(key)));
    await tx.done;
  }
}

export async function listActivity(): Promise<ActivityEntry[]> {
  const db = await getDb();
  const all = await db.getAllFromIndex("activity", "by-at");
  return all.reverse();
}

export async function clearActivity(): Promise<void> {
  const db = await getDb();
  await db.clear("activity");
}

/* ---------- Exports ---------- */

export async function saveExport(name: string, blob: Blob): Promise<ExportRecord> {
  const db = await getDb();
  const record: ExportRecord = {
    id: newId(),
    at: Date.now(),
    name,
    type: blob.type,
    size: blob.size,
    blob,
  };
  await db.put("exports", record);
  return record;
}

export async function listExports(): Promise<ExportRecord[]> {
  const db = await getDb();
  const all = await db.getAllFromIndex("exports", "by-at");
  return all.reverse();
}

export async function deleteExport(id: string): Promise<void> {
  const db = await getDb();
  await db.delete("exports", id);
}

/* ---------- Usage / clear / export / import ---------- */

export async function storageUsage(): Promise<StorageUsage> {
  const [images, albums, exports] = await Promise.all([listImages(), listAlbums(), listExports()]);

  const perAlbum = albums.map((album) => {
    const members = images.filter((image) => image.albumIds.includes(album.id));
    return {
      album,
      count: members.length,
      bytes: members.reduce((sum, m) => sum + m.size, 0),
    };
  });
  const unfiledImages = images.filter((image) => image.albumIds.length === 0);

  let estimate: StorageUsage["estimate"] = null;
  if (typeof navigator !== "undefined" && navigator.storage?.estimate) {
    try {
      const raw = await navigator.storage.estimate();
      estimate = { usage: raw.usage, quota: raw.quota };
    } catch {
      estimate = null;
    }
  }

  return {
    imageCount: images.length,
    imageBytes: images.reduce((sum, image) => sum + image.size, 0),
    exportCount: exports.length,
    exportBytes: exports.reduce((sum, record) => sum + record.size, 0),
    perAlbum,
    unfiled: {
      count: unfiledImages.length,
      bytes: unfiledImages.reduce((sum, image) => sum + image.size, 0),
    },
    estimate,
  };
}

export async function clearAllData(): Promise<void> {
  const db = await getDb();
  await Promise.all([
    db.clear("images"),
    db.clear("albums"),
    db.clear("activity"),
    db.clear("exports"),
  ]);
}

interface ExportManifest {
  version: 1;
  exportedAt: number;
  images: (Omit<StoredImage, "blob" | "thumbnail"> & { file: string })[];
  albums: Album[];
}

/** Serializable snapshot of the library for the settings export-data flow. */
export async function buildExportManifest(): Promise<{
  manifest: ExportManifest;
  files: { path: string; blob: Blob }[];
}> {
  const [images, albums] = await Promise.all([listImages(), listAlbums()]);
  const files: { path: string; blob: Blob }[] = [];
  const manifestImages = images.map((image) => {
    const ext = image.type.split("/")[1] ?? "bin";
    const path = `images/${image.id}.${ext}`;
    files.push({ path, blob: image.blob });
    // eslint-disable-next-line @typescript-eslint/no-unused-vars -- omit binary fields from the JSON manifest
    const { blob: _blob, thumbnail: _thumbnail, ...meta } = image;
    return { ...meta, file: path };
  });
  return {
    manifest: { version: 1, exportedAt: Date.now(), images: manifestImages, albums },
    files,
  };
}

/** Restore a library snapshot produced by buildExportManifest (skips hash duplicates). */
export async function importManifest(
  manifest: ExportManifest,
  readFile: (path: string) => Uint8Array | undefined,
  makeThumbnail: (blob: Blob) => Promise<Blob | null>,
): Promise<{ imported: number; skipped: number }> {
  if (manifest.version !== 1) throw new Error("Unsupported backup version");
  const db = await getDb();
  let imported = 0;
  let skipped = 0;

  for (const album of manifest.albums) {
    const existing = await db.get("albums", album.id);
    if (!existing) await db.put("albums", album);
  }

  for (const meta of manifest.images) {
    const duplicate = await findImageByHash(meta.hash);
    const existing = await db.get("images", meta.id);
    if (duplicate || existing) {
      skipped += 1;
      continue;
    }
    const data = readFile(meta.file);
    if (!data) {
      skipped += 1;
      continue;
    }
    const blob = new Blob([data.buffer as ArrayBuffer], { type: meta.type });
    // eslint-disable-next-line @typescript-eslint/no-unused-vars -- drop the manifest-only file path
    const { file: _file, ...rest } = meta;
    await db.put("images", {
      ...rest,
      blob,
      thumbnail: await makeThumbnail(blob),
    });
    imported += 1;
  }

  return { imported, skipped };
}

export type { ExportManifest };
