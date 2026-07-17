import { describe, it, expect, vi } from "vitest";
import { ingestFile, isAcceptedType } from "./ingest";
import { MAX_FILE_BYTES } from "./types";
import type { StoredImage } from "@/lib/storage";

describe("isAcceptedType", () => {
  it("accepts the supported raster formats", () => {
    for (const type of ["image/png", "image/jpeg", "image/webp", "image/gif", "image/avif"]) {
      expect(isAcceptedType(type)).toBe(true);
    }
  });

  it("rejects unsupported or empty types", () => {
    expect(isAcceptedType("image/tiff")).toBe(false);
    expect(isAcceptedType("image/svg+xml")).toBe(false);
    expect(isAcceptedType("application/pdf")).toBe(false);
    expect(isAcceptedType("")).toBe(false);
  });
});

/** A File-shaped stub — ingestFile's validation reads only name/type/size. */
function fakeFile(name: string, type: string, size: number): File {
  return { name, type, size } as unknown as File;
}

describe("ingestFile — validation (pre-decode)", () => {
  const neverFound = async (): Promise<StoredImage | undefined> => undefined;

  it("rejects an unsupported MIME type without touching the library", async () => {
    const findByHash = vi.fn(neverFound);
    const result = await ingestFile(fakeFile("scan.tiff", "image/tiff", 1024), findByHash);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.fileName).toBe("scan.tiff");
      expect(result.reason).toContain("Unsupported type");
    }
    expect(findByHash).not.toHaveBeenCalled();
  });

  it("names an unknown-type file honestly in the rejection reason", async () => {
    const result = await ingestFile(fakeFile("mystery", "", 512), () => neverFound());
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toContain("unknown");
  });

  it("rejects a file that exceeds the per-file byte limit", async () => {
    const findByHash = vi.fn(neverFound);
    const result = await ingestFile(
      fakeFile("huge.png", "image/png", MAX_FILE_BYTES + 1),
      findByHash,
    );

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toContain("per-file limit");
    expect(findByHash).not.toHaveBeenCalled();
  });
});
