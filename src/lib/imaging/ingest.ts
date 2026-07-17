import { decodeImage, encodeCanvas } from "./encode";
import { thumbnailCanvas } from "./pipeline";
import { sha256Hex } from "./hash";
import { ACCEPTED_TYPES, MAX_FILE_BYTES } from "./types";
import { formatBytes } from "@/lib/format";
import { newId, type StoredImage } from "@/lib/storage";

export interface IngestSuccess {
  ok: true;
  image: StoredImage;
  bitmap: ImageBitmap;
  /** Set when an image with the same content hash already exists in the library. */
  duplicateOf?: StoredImage;
}

export interface IngestFailure {
  ok: false;
  fileName: string;
  reason: string;
}

export type IngestResult = IngestSuccess | IngestFailure;

const THUMB_EDGE = 320;

export function isAcceptedType(type: string): boolean {
  return (ACCEPTED_TYPES as readonly string[]).includes(type);
}

export async function makeThumbnail(blob: Blob): Promise<Blob | null> {
  try {
    const bitmap = await decodeImage(blob);
    const canvas = thumbnailCanvas(bitmap, THUMB_EDGE);
    bitmap.close();
    return await encodeCanvas(canvas, "webp", 0.8).catch(() => encodeCanvas(canvas, "jpeg", 0.8));
  } catch {
    return null;
  }
}

/**
 * Validate and decode one file into a StoredImage record. Per-file errors are
 * returned (not thrown) so the rest of a batch continues (PRODUCT_SPEC §4.1).
 */
export async function ingestFile(
  file: File,
  findByHash: (hash: string) => Promise<StoredImage | undefined>,
): Promise<IngestResult> {
  const fileName = file.name || "pasted-image";

  if (!isAcceptedType(file.type)) {
    return {
      ok: false,
      fileName,
      reason: `Unsupported type ${file.type || "unknown"} — PNG, JPEG, WebP, GIF or AVIF only`,
    };
  }
  if (file.size > MAX_FILE_BYTES) {
    return {
      ok: false,
      fileName,
      reason: `${formatBytes(file.size)} exceeds the ${formatBytes(MAX_FILE_BYTES)} per-file limit`,
    };
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await decodeImage(file);
  } catch {
    return { ok: false, fileName, reason: "File could not be decoded as an image" };
  }

  const hash = await sha256Hex(file);
  const duplicateOf = await findByHash(hash);
  const thumbnail = await makeThumbnail(file);
  const now = Date.now();

  const image: StoredImage = {
    id: newId(),
    name: fileName,
    type: file.type,
    size: file.size,
    width: bitmap.width,
    height: bitmap.height,
    hash,
    createdAt: now,
    updatedAt: now,
    blob: file,
    thumbnail,
    tags: [],
    favorite: false,
    albumIds: [],
  };

  return { ok: true, image, bitmap, duplicateOf };
}

/** Extract image files from a paste event (image data or copied files). */
export function filesFromClipboard(event: ClipboardEvent): File[] {
  const items = event.clipboardData?.items;
  if (!items) return [];
  const files: File[] = [];
  for (const item of items) {
    if (item.kind === "file") {
      const file = item.getAsFile();
      if (file && file.type.startsWith("image/")) files.push(file);
    }
  }
  return files;
}
