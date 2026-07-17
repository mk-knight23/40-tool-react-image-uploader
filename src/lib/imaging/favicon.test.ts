import { describe, it, expect } from "vitest";
import { buildIco } from "./favicon";

function readU16LE(bytes: Uint8Array, offset: number): number {
  return bytes[offset] | (bytes[offset + 1] << 8);
}
function readU32LE(bytes: Uint8Array, offset: number): number {
  return (
    (bytes[offset] |
      (bytes[offset + 1] << 8) |
      (bytes[offset + 2] << 16) |
      (bytes[offset + 3] << 24)) >>>
    0
  );
}

describe("buildIco", () => {
  const entries = [
    { size: 16, png: new Uint8Array(10).fill(1) },
    { size: 32, png: new Uint8Array(20).fill(2) },
  ];

  it("writes a valid ICONDIR header (reserved 0, type 1, entry count)", () => {
    const ico = buildIco(entries);
    expect(readU16LE(ico, 0)).toBe(0); // reserved
    expect(readU16LE(ico, 2)).toBe(1); // type: icon
    expect(readU16LE(ico, 4)).toBe(2); // number of images
  });

  it("sizes the buffer as header + directory + all PNG payloads", () => {
    const ico = buildIco(entries);
    // 6-byte header + 16 bytes per entry + payload bytes (10 + 20)
    expect(ico.length).toBe(6 + 16 * 2 + 30);
  });

  it("records each entry's dimensions, byte length, and data offset", () => {
    const ico = buildIco(entries);
    const firstEntry = 6;
    expect(ico[firstEntry]).toBe(16); // width
    expect(ico[firstEntry + 1]).toBe(16); // height
    expect(readU32LE(ico, firstEntry + 8)).toBe(10); // payload length
    expect(readU32LE(ico, firstEntry + 12)).toBe(6 + 16 * 2); // first payload offset

    const secondEntry = 6 + 16;
    expect(ico[secondEntry]).toBe(32);
    expect(readU32LE(ico, secondEntry + 8)).toBe(20);
    expect(readU32LE(ico, secondEntry + 12)).toBe(6 + 16 * 2 + 10);
  });

  it("encodes a 256px icon as 0 in the single-byte dimension field", () => {
    const ico = buildIco([{ size: 256, png: new Uint8Array(4) }]);
    expect(ico[6]).toBe(0);
    expect(ico[7]).toBe(0);
  });
});
