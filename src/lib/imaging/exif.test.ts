import { describe, it, expect } from "vitest";
import { detectMetadata, isMetadataClean, type MetadataSummary } from "./exif";

/* ---------- byte-fixture builders ----------
 * The parser reads raw container bytes, so every fixture below is a hand-built
 * byte array with real JPEG/PNG/WebP/TIFF structure — no mocks. Helpers keep the
 * offsets readable and correct.
 */
function bytes(...nums: number[]): Uint8Array {
  return Uint8Array.from(nums);
}
function str(text: string): Uint8Array {
  return new TextEncoder().encode(text);
}
function u16be(n: number): Uint8Array {
  return bytes((n >> 8) & 0xff, n & 0xff);
}
function u16le(n: number): Uint8Array {
  return bytes(n & 0xff, (n >> 8) & 0xff);
}
function u32be(n: number): Uint8Array {
  return bytes((n >>> 24) & 0xff, (n >>> 16) & 0xff, (n >>> 8) & 0xff, n & 0xff);
}
function u32le(n: number): Uint8Array {
  return bytes(n & 0xff, (n >>> 8) & 0xff, (n >>> 16) & 0xff, (n >>> 24) & 0xff);
}
function concat(...parts: Uint8Array[]): Uint8Array {
  const total = parts.reduce((sum, p) => sum + p.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}
function blobOf(data: Uint8Array): Blob {
  return new Blob([data.buffer as ArrayBuffer]);
}

/** Wrap a raw TIFF block in a JPEG APP1 EXIF segment (with the "Exif\0\0" prefix). */
function jpegWithTiff(tiff: Uint8Array): Uint8Array {
  return concat(
    bytes(0xff, 0xd8), // SOI
    bytes(0xff, 0xe1), // APP1
    u16be(2 + 6 + tiff.length), // segment length
    str("Exif"),
    bytes(0x00, 0x00), // "Exif\0\0"
    tiff,
    bytes(0xff, 0xd9), // EOI
  );
}

/**
 * Little-endian TIFF exercising every IFD0 value path: inline ASCII (Make),
 * pointer ASCII with count > 4 (Model, DateTime), a GPS sub-IFD pointer, and an
 * EXIF sub-IFD pointer. Offsets are relative to the TIFF start.
 */
function richLittleEndianTiff(): Uint8Array {
  return concat(
    str("II"), // 0..1  byte order
    u16le(0x2a), // 2..3  magic
    u32le(8), // 4..7  IFD0 at offset 8
    u16le(5), // 8..9  IFD0 entry count
    // entry0 Make (10..21): ASCII count 3 inline "MK\0"
    u16le(0x010f), u16le(2), u32le(3), bytes(0x4d, 0x4b, 0x00, 0x00),
    // entry1 Model (22..33): ASCII count 7 → pointer to offset 74
    u16le(0x0110), u16le(2), u32le(7), u32le(74),
    // entry2 DateTime (34..45): ASCII count 5 → pointer to offset 81
    u16le(0x0132), u16le(2), u32le(5), u32le(81),
    // entry3 GPS IFD pointer (46..57) → offset 86
    u16le(0x8825), u16le(4), u32le(1), u32le(86),
    // entry4 EXIF IFD pointer (58..69) → offset 104
    u16le(0x8769), u16le(4), u32le(1), u32le(104),
    u32le(0), // 70..73 next IFD = none
    str("Camera"), bytes(0x00), // 74..80 Model value
    str("2024"), bytes(0x00), // 81..85 DateTime value
    // GPS IFD at 86: one entry (GPSLatitudeRef)
    u16le(1), // 86..87 count
    u16le(0x0001), u16le(2), u32le(2), bytes(0x4e, 0x00, 0x00, 0x00), // 88..99
    u32le(0), // 100..103 next
    // EXIF sub-IFD at 104: one entry (ExifVersion)
    u16le(1), // 104..105 count
    u16le(0x9000), u16le(7), u32le(4), bytes(0x30, 0x32, 0x33, 0x30), // 106..117
    u32le(0), // 118..121 next
  );
}

describe("detectMetadata — container detection", () => {
  it("returns an empty summary for a buffer too short to be an image", async () => {
    const summary = await detectMetadata(blobOf(bytes(0, 1, 2, 3)));
    expect(summary.hasExif).toBe(false);
    expect(summary.tagCount).toBe(0);
  });

  it("returns an empty summary for an unrecognized container", async () => {
    const summary = await detectMetadata(blobOf(new Uint8Array(32).fill(0x41)));
    expect(summary).toMatchObject({ hasExif: false, hasXmp: false, hasIptc: false, hasGps: false });
  });
});

describe("detectMetadata — JPEG segments", () => {
  it("reads Make, Model, DateTime and flags GPS from a full little-endian EXIF IFD", async () => {
    const summary = await detectMetadata(blobOf(jpegWithTiff(richLittleEndianTiff())));
    expect(summary.hasExif).toBe(true);
    expect(summary.make).toBe("MK");
    expect(summary.model).toBe("Camera");
    expect(summary.dateTime).toBe("2024");
    expect(summary.hasGps).toBe(true);
    // 5 IFD0 tags + 1 GPS tag + 1 EXIF sub-IFD tag.
    expect(summary.tagCount).toBe(7);
  });

  it("reads a big-endian (MM) TIFF and decodes the orientation SHORT", async () => {
    const tiff = concat(
      str("MM"),
      u16be(0x2a),
      u32be(8),
      u16be(1), // one entry
      u16be(0x0112), u16be(3), u32be(1), bytes(0x00, 0x06, 0x00, 0x00), // orientation = 6
      u32be(0),
    );
    const summary = await detectMetadata(blobOf(jpegWithTiff(tiff)));
    expect(summary.hasExif).toBe(true);
    expect(summary.orientation).toBe(6);
  });

  it("flags XMP from an APP1 Adobe xap namespace segment", async () => {
    const marker = str("http://ns.adobe.com/xap/1.0/"); // exactly 28 bytes
    const jpeg = concat(
      bytes(0xff, 0xd8),
      bytes(0xff, 0xe1),
      u16be(2 + marker.length),
      marker,
      bytes(0xff, 0xd9),
    );
    const summary = await detectMetadata(blobOf(jpeg));
    expect(summary.hasXmp).toBe(true);
    expect(summary.hasExif).toBe(false);
  });

  it("flags IPTC from an APP13 Photoshop 3.0 segment", async () => {
    const marker = str("Photoshop 3.0"); // 13 bytes
    const jpeg = concat(
      bytes(0xff, 0xd8),
      bytes(0xff, 0xed),
      u16be(2 + marker.length),
      marker,
      bytes(0xff, 0xd9),
    );
    const summary = await detectMetadata(blobOf(jpeg));
    expect(summary.hasIptc).toBe(true);
  });

  it("stops scanning at the start-of-scan marker", async () => {
    const jpeg = concat(bytes(0xff, 0xd8), bytes(0xff, 0xda), new Uint8Array(16).fill(0));
    const summary = await detectMetadata(blobOf(jpeg));
    expect(summary.hasExif).toBe(false);
  });
});

describe("detectMetadata — PNG chunks", () => {
  const signature = bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a);
  const iend = concat(u32be(0), str("IEND"), u32be(0));

  it("reports no metadata for a PNG that carries no ancillary chunks", async () => {
    const summary = await detectMetadata(blobOf(concat(signature, iend)));
    expect(summary.hasExif).toBe(false);
    expect(summary.hasXmp).toBe(false);
  });

  it("parses an eXIf chunk as EXIF metadata", async () => {
    const tiff = concat(str("II"), u16le(0x2a), u32le(8), u16le(0));
    const chunk = concat(u32be(tiff.length), str("eXIf"), tiff, u32be(0));
    const summary = await detectMetadata(blobOf(concat(signature, chunk, iend)));
    expect(summary.hasExif).toBe(true);
  });

  it("flags XMP from an iTXt chunk with the Adobe keyword", async () => {
    const data = concat(str("XML:com.adobe.xmp"), bytes(0x00));
    const chunk = concat(u32be(data.length), str("iTXt"), data, u32be(0));
    const summary = await detectMetadata(blobOf(concat(signature, chunk, iend)));
    expect(summary.hasXmp).toBe(true);
  });
});

describe("detectMetadata — WebP chunks", () => {
  function webp(...chunks: Uint8Array[]): Uint8Array {
    const body = concat(str("WEBP"), ...chunks);
    return concat(str("RIFF"), u32le(body.length), body);
  }

  it("parses an EXIF chunk", async () => {
    const tiff = concat(str("II"), u16le(0x2a), u32le(8), u16le(0));
    const chunk = concat(str("EXIF"), u32le(tiff.length), tiff);
    const summary = await detectMetadata(blobOf(webp(chunk)));
    expect(summary.hasExif).toBe(true);
  });

  it("flags an XMP chunk", async () => {
    const chunk = concat(str("XMP "), u32le(0));
    const summary = await detectMetadata(blobOf(webp(chunk)));
    expect(summary.hasXmp).toBe(true);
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

  it("is false when any single metadata category is present", () => {
    expect(isMetadataClean({ ...base, hasExif: true })).toBe(false);
    expect(isMetadataClean({ ...base, hasGps: true })).toBe(false);
    expect(isMetadataClean({ ...base, hasXmp: true })).toBe(false);
    expect(isMetadataClean({ ...base, hasIptc: true })).toBe(false);
  });
});
