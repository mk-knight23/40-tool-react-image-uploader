import { describe, it, expect } from "vitest";
import { detectMetadata, isMetadataClean, type MetadataSummary } from "./exif";

/**
 * Minimal but valid JPEG carrying a single APP1 EXIF segment with one IFD0
 * entry (Make = "MK"), little-endian TIFF. Hand-built so the byte parser is
 * exercised against real container structure, not a mock.
 */
function jpegWithExifMake(): Uint8Array {
  return Uint8Array.from([
    0xff, 0xd8, // SOI
    0xff, 0xe1, // APP1 marker
    0x00, 0x22, // segment length = 34
    0x45, 0x78, 0x69, 0x66, 0x00, 0x00, // "Exif\0\0"
    0x49, 0x49, 0x2a, 0x00, 0x08, 0x00, 0x00, 0x00, // TIFF header (II), IFD0 at offset 8
    0x01, 0x00, // IFD0 entry count = 1
    0x0f, 0x01, 0x02, 0x00, 0x03, 0x00, 0x00, 0x00, 0x4d, 0x4b, 0x00, 0x00, // Make="MK\0"
    0x00, 0x00, 0x00, 0x00, // next IFD offset = 0
    0xff, 0xd9, // EOI
  ]);
}

function minimalPngNoMetadata(): Uint8Array {
  return Uint8Array.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, // PNG signature
    0x00, 0x00, 0x00, 0x00, // IEND length = 0
    0x49, 0x45, 0x4e, 0x44, // "IEND"
    0xae, 0x42, 0x60, 0x82, // CRC
  ]);
}

function blobOf(bytes: Uint8Array): Blob {
  return new Blob([bytes.buffer as ArrayBuffer]);
}

describe("detectMetadata", () => {
  it("returns an empty summary for a buffer too short to be an image", async () => {
    const summary = await detectMetadata(blobOf(Uint8Array.from([0, 1, 2, 3])));
    expect(summary.hasExif).toBe(false);
    expect(summary.tagCount).toBe(0);
  });

  it("parses a JPEG APP1 EXIF segment and reads the camera Make tag", async () => {
    const summary = await detectMetadata(blobOf(jpegWithExifMake()));
    expect(summary.hasExif).toBe(true);
    expect(summary.make).toBe("MK");
    expect(summary.tagCount).toBe(1);
  });

  it("reports no EXIF for a PNG that carries no metadata chunks", async () => {
    const summary = await detectMetadata(blobOf(minimalPngNoMetadata()));
    expect(summary.hasExif).toBe(false);
    expect(summary.hasXmp).toBe(false);
  });

  it("returns an empty summary for an unrecognized container", async () => {
    const bytes = new Uint8Array(32).fill(0x41);
    const summary = await detectMetadata(blobOf(bytes));
    expect(summary).toMatchObject({ hasExif: false, hasXmp: false, hasIptc: false, hasGps: false });
  });
});

describe("isMetadataClean", () => {
  const base: MetadataSummary = {
    hasExif: false,
    hasXmp: false,
    hasIptc: false,
    hasGps: false,
    tagCount: 0,
  };

  it("is true when no metadata of any kind is present", () => {
    expect(isMetadataClean(base)).toBe(true);
  });

  it("is false when any metadata category is present", () => {
    expect(isMetadataClean({ ...base, hasExif: true })).toBe(false);
    expect(isMetadataClean({ ...base, hasGps: true })).toBe(false);
    expect(isMetadataClean({ ...base, hasXmp: true })).toBe(false);
    expect(isMetadataClean({ ...base, hasIptc: true })).toBe(false);
  });
});
