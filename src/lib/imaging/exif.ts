/**
 * Metadata detection by parsing container bytes — never assumed (PRODUCT_SPEC §4.6).
 * Supports JPEG (APP1 EXIF/XMP, APP13 IPTC), PNG (eXIf, XMP iTXt), WebP (EXIF/XMP chunks).
 * Removal itself is guaranteed by canvas re-encode; this module VERIFIES it.
 */

export interface MetadataSummary {
  hasExif: boolean;
  hasXmp: boolean;
  hasIptc: boolean;
  hasGps: boolean;
  make?: string;
  model?: string;
  dateTime?: string;
  orientation?: number;
  tagCount: number;
}

export function isMetadataClean(summary: MetadataSummary): boolean {
  return !summary.hasExif && !summary.hasXmp && !summary.hasIptc && !summary.hasGps;
}

const EMPTY: MetadataSummary = {
  hasExif: false,
  hasXmp: false,
  hasIptc: false,
  hasGps: false,
  tagCount: 0,
};

export async function detectMetadata(blob: Blob): Promise<MetadataSummary> {
  const buffer = await blob.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  if (bytes.length < 12) return { ...EMPTY };

  if (bytes[0] === 0xff && bytes[1] === 0xd8) return parseJpeg(bytes);
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return parsePng(bytes);
  }
  if (ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 4) === "WEBP") return parseWebp(bytes);
  return { ...EMPTY };
}

function ascii(bytes: Uint8Array, offset: number, length: number): string {
  let out = "";
  for (let i = offset; i < offset + length && i < bytes.length; i++) {
    out += String.fromCharCode(bytes[i]);
  }
  return out;
}

/* ---------- JPEG ---------- */

function parseJpeg(bytes: Uint8Array): MetadataSummary {
  const summary: MetadataSummary = { ...EMPTY };
  let offset = 2;
  while (offset + 4 <= bytes.length) {
    if (bytes[offset] !== 0xff) break;
    const marker = bytes[offset + 1];
    if (marker === 0xd9 || marker === 0xda) break; // EOI / start of scan
    const segLength = (bytes[offset + 2] << 8) | bytes[offset + 3];
    if (segLength < 2) break;
    const dataStart = offset + 4;
    const dataLength = segLength - 2;

    if (marker === 0xe1) {
      if (ascii(bytes, dataStart, 6) === "Exif\0\0") {
        parseTiff(bytes, dataStart + 6, summary);
      } else if (ascii(bytes, dataStart, 28).startsWith("http://ns.adobe.com/xap/1.0/")) {
        summary.hasXmp = true;
      }
    } else if (marker === 0xed && ascii(bytes, dataStart, 13) === "Photoshop 3.0") {
      summary.hasIptc = true;
    }
    offset = dataStart + dataLength;
  }
  return summary;
}

/* ---------- TIFF/EXIF IFD ---------- */

const TAG_MAKE = 0x010f;
const TAG_MODEL = 0x0110;
const TAG_ORIENTATION = 0x0112;
const TAG_DATETIME = 0x0132;
const TAG_EXIF_IFD = 0x8769;
const TAG_GPS_IFD = 0x8825;

function parseTiff(bytes: Uint8Array, tiffStart: number, summary: MetadataSummary): void {
  if (tiffStart + 8 > bytes.length) return;
  const order = ascii(bytes, tiffStart, 2);
  const littleEndian = order === "II";
  if (!littleEndian && order !== "MM") return;

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const u16 = (o: number) => view.getUint16(o, littleEndian);
  const u32 = (o: number) => view.getUint32(o, littleEndian);

  if (u16(tiffStart + 2) !== 0x002a) return;
  summary.hasExif = true;

  const readIfd = (ifdOffset: number, isGps: boolean): void => {
    const start = tiffStart + ifdOffset;
    if (start + 2 > bytes.length) return;
    const count = u16(start);
    summary.tagCount += count;
    if (isGps && count > 0) summary.hasGps = true;

    for (let i = 0; i < count; i++) {
      const entry = start + 2 + i * 12;
      if (entry + 12 > bytes.length) return;
      const tag = u16(entry);
      const type = u16(entry + 2);
      const valueCount = u32(entry + 4);

      if (!isGps) {
        if (tag === TAG_GPS_IFD) {
          readIfd(u32(entry + 8), true);
          continue;
        }
        if (tag === TAG_EXIF_IFD) {
          readIfd(u32(entry + 8), false);
          continue;
        }
        if (tag === TAG_ORIENTATION && type === 3) {
          summary.orientation = u16(entry + 8);
          continue;
        }
        if ((tag === TAG_MAKE || tag === TAG_MODEL || tag === TAG_DATETIME) && type === 2) {
          const valueOffset = valueCount <= 4 ? entry + 8 : tiffStart + u32(entry + 8);
          const raw = ascii(bytes, valueOffset, Math.min(valueCount, 64)).replace(/\0+$/, "").trim();
          if (tag === TAG_MAKE) summary.make = raw;
          else if (tag === TAG_MODEL) summary.model = raw;
          else summary.dateTime = raw;
        }
      }
    }
  };

  readIfd(u32(tiffStart + 4), false);
}

/* ---------- PNG ---------- */

function parsePng(bytes: Uint8Array): MetadataSummary {
  const summary: MetadataSummary = { ...EMPTY };
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let offset = 8;
  while (offset + 8 <= bytes.length) {
    const length = view.getUint32(offset);
    const type = ascii(bytes, offset + 4, 4);
    if (type === "eXIf") {
      parseTiff(bytes, offset + 8, summary);
      summary.hasExif = true;
    } else if (type === "iTXt" || type === "tEXt") {
      const keyword = ascii(bytes, offset + 8, Math.min(length, 24));
      if (keyword.startsWith("XML:com.adobe.xmp")) summary.hasXmp = true;
    } else if (type === "IEND") {
      break;
    }
    offset += 12 + length; // length + type + data + CRC
  }
  return summary;
}

/* ---------- WebP ---------- */

function parseWebp(bytes: Uint8Array): MetadataSummary {
  const summary: MetadataSummary = { ...EMPTY };
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let offset = 12;
  while (offset + 8 <= bytes.length) {
    const type = ascii(bytes, offset, 4);
    const length = view.getUint32(offset + 4, true);
    if (type === "EXIF") {
      let dataStart = offset + 8;
      // Some encoders include the "Exif\0\0" prefix inside the chunk.
      if (ascii(bytes, dataStart, 6) === "Exif\0\0") dataStart += 6;
      parseTiff(bytes, dataStart, summary);
      summary.hasExif = true;
    } else if (type === "XMP ") {
      summary.hasXmp = true;
    }
    offset += 8 + length + (length % 2); // chunks are 2-byte aligned
  }
  return summary;
}
