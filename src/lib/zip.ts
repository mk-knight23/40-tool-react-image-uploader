import { zip, unzip, type AsyncZippable, type Unzipped } from "fflate";

/**
 * Zip building via fflate's async API — fflate spawns its own Web Workers from
 * blob URLs, so large batches never block the main thread (PRODUCT_SPEC §4.10).
 * Image payloads are stored uncompressed (level 0): they're already compressed.
 */
export function createZip(files: { name: string; data: Uint8Array; compress?: boolean }[]): Promise<Blob> {
  const entries: AsyncZippable = {};
  const used = new Set<string>();
  for (const file of files) {
    const name = uniqueName(used, file.name);
    entries[name] = [file.data, { level: file.compress ? 6 : 0 }];
  }
  return new Promise((resolve, reject) => {
    zip(entries, (error, data) => {
      if (error) reject(error);
      else resolve(new Blob([data.buffer as ArrayBuffer], { type: "application/zip" }));
    });
  });
}

/** Deduplicate file names inside an archive: photo.png, photo-2.png, … */
export function uniqueName(used: Set<string>, name: string): string {
  if (!used.has(name)) {
    used.add(name);
    return name;
  }
  const dot = name.lastIndexOf(".");
  const base = dot > 0 ? name.slice(0, dot) : name;
  const ext = dot > 0 ? name.slice(dot) : "";
  let counter = 2;
  let candidate = `${base}-${counter}${ext}`;
  while (used.has(candidate)) {
    counter += 1;
    candidate = `${base}-${counter}${ext}`;
  }
  used.add(candidate);
  return candidate;
}

/** Read a zip archive into a map of path → bytes (used by data import). */
export function readZip(data: Uint8Array): Promise<Unzipped> {
  return new Promise((resolve, reject) => {
    unzip(data, (error, unzipped) => {
      if (error) reject(error);
      else resolve(unzipped);
    });
  });
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  // Give the browser a beat to start the download before revoking.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
