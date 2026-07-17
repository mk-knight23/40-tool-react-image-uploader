// @vitest-environment jsdom
import "fake-indexeddb/auto";
import { describe, it, expect, beforeEach } from "vitest";
import {
  putImage,
  getImage,
  listImages,
  findImageByHash,
  findDuplicateGroups,
  createAlbum,
  listAlbums,
  deleteAlbum,
  updateImage,
  logActivity,
  listActivity,
  saveExport,
  listExports,
  deleteExport,
  storageUsage,
  clearAllData,
  importManifest,
  type StoredImage,
  type ExportManifest,
} from "./storage";
import { setPrefs } from "./prefs";

function makeImage(overrides: Partial<StoredImage> = {}): StoredImage {
  const id = overrides.id ?? crypto.randomUUID();
  const now = overrides.createdAt ?? Date.now();
  return {
    id,
    name: "photo.png",
    type: "image/png",
    size: 1024,
    width: 100,
    height: 100,
    hash: "hash-" + id,
    createdAt: now,
    updatedAt: now,
    blob: new Blob([new Uint8Array([1, 2, 3])], { type: "image/png" }),
    thumbnail: null,
    tags: [],
    favorite: false,
    albumIds: [],
    ...overrides,
  };
}

beforeEach(async () => {
  await clearAllData();
});

describe("image store", () => {
  it("stores and retrieves an image by id", async () => {
    const image = makeImage({ id: "img-1" });
    await putImage(image);
    const fetched = await getImage("img-1");
    expect(fetched?.name).toBe("photo.png");
    expect(fetched?.size).toBe(1024);
  });

  it("lists images newest-first by creation time", async () => {
    await putImage(makeImage({ id: "old", createdAt: 1000 }));
    await putImage(makeImage({ id: "new", createdAt: 2000 }));
    const list = await listImages();
    expect(list.map((i) => i.id)).toEqual(["new", "old"]);
  });

  it("finds an image by its content hash", async () => {
    await putImage(makeImage({ id: "h", hash: "abc123" }));
    const found = await findImageByHash("abc123");
    expect(found?.id).toBe("h");
    expect(await findImageByHash("missing")).toBeUndefined();
  });

  it("groups only images that share a hash with another", async () => {
    await putImage(makeImage({ id: "a", hash: "dup" }));
    await putImage(makeImage({ id: "b", hash: "dup" }));
    await putImage(makeImage({ id: "c", hash: "unique" }));
    const groups = await findDuplicateGroups();
    expect(groups).toHaveLength(1);
    expect(groups[0].map((i) => i.id).sort()).toEqual(["a", "b"]);
  });

  it("updates mutable image fields and bumps updatedAt", async () => {
    await putImage(makeImage({ id: "u", updatedAt: 1 }));
    const updated = await updateImage("u", { favorite: true, tags: ["sky"] });
    expect(updated?.favorite).toBe(true);
    expect(updated?.tags).toEqual(["sky"]);
    expect(updated!.updatedAt).toBeGreaterThan(1);
  });
});

describe("albums", () => {
  it("creates and lists albums in creation order", async () => {
    const first = await createAlbum("Trips");
    await new Promise((resolve) => setTimeout(resolve, 5));
    const second = await createAlbum("Products");
    const albums = await listAlbums();
    expect(albums.map((a) => a.id)).toEqual([first.id, second.id]);
  });

  it("detaches a deleted album from any images that referenced it", async () => {
    const album = await createAlbum("Temp");
    await putImage(makeImage({ id: "member", albumIds: [album.id] }));
    await deleteAlbum(album.id);
    expect((await getImage("member"))?.albumIds).toEqual([]);
    expect(await listAlbums()).toHaveLength(0);
  });
});

describe("activity log", () => {
  it("records entries when history is enabled and lists them newest-first", async () => {
    await logActivity("import", "one");
    // Guarantee a distinct millisecond so the by-time ordering is deterministic.
    await new Promise((resolve) => setTimeout(resolve, 5));
    await logActivity("export", "two");
    const entries = await listActivity();
    expect(entries).toHaveLength(2);
    expect(entries.map((e) => e.action)).toEqual(["export", "import"]);
  });

  it("writes nothing when history is disabled", async () => {
    setPrefs({ historyEnabled: false });
    await logActivity("import", "should not persist");
    expect(await listActivity()).toHaveLength(0);
    setPrefs({ historyEnabled: true });
  });
});

describe("exports", () => {
  it("saves, lists, and deletes export records", async () => {
    const record = await saveExport("out.webp", new Blob(["x"], { type: "image/webp" }));
    expect((await listExports()).map((e) => e.id)).toContain(record.id);
    await deleteExport(record.id);
    expect(await listExports()).toHaveLength(0);
  });
});

describe("storageUsage", () => {
  it("counts images and reports unfiled bytes", async () => {
    await putImage(makeImage({ id: "x", size: 2048 }));
    const usage = await storageUsage();
    expect(usage.imageCount).toBe(1);
    expect(usage.imageBytes).toBe(2048);
    expect(usage.unfiled.count).toBe(1);
  });
});

describe("importManifest", () => {
  it("imports new images and skips ones whose hash already exists", async () => {
    await putImage(makeImage({ id: "existing", hash: "already-here" }));
    const manifest: ExportManifest = {
      version: 1,
      exportedAt: Date.now(),
      albums: [],
      images: [
        {
          id: "existing", // duplicate hash -> skipped
          name: "dup.png",
          type: "image/png",
          size: 10,
          width: 1,
          height: 1,
          hash: "already-here",
          createdAt: 1,
          updatedAt: 1,
          tags: [],
          favorite: false,
          albumIds: [],
          file: "images/existing.png",
        },
        {
          id: "fresh",
          name: "new.png",
          type: "image/png",
          size: 10,
          width: 1,
          height: 1,
          hash: "brand-new",
          createdAt: 1,
          updatedAt: 1,
          tags: [],
          favorite: false,
          albumIds: [],
          file: "images/fresh.png",
        },
      ],
    };
    const bytes = new Uint8Array([9, 9, 9]);
    const result = await importManifest(
      manifest,
      (path) => (path === "images/fresh.png" ? bytes : undefined),
      async () => null,
    );
    expect(result).toEqual({ imported: 1, skipped: 1 });
    expect(await getImage("fresh")).toBeDefined();
  });

  it("rejects an unsupported backup version", async () => {
    const bad = { version: 2 } as unknown as ExportManifest;
    await expect(importManifest(bad, () => undefined, async () => null)).rejects.toThrow(
      /Unsupported backup version/,
    );
  });
});
