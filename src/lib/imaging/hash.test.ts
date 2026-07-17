import { describe, it, expect } from "vitest";
import { sha256Hex } from "./hash";

describe("sha256Hex", () => {
  it("matches the known SHA-256 digest of 'abc'", async () => {
    const hash = await sha256Hex(new Blob(["abc"]));
    expect(hash).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  });

  it("returns 64 lowercase hex characters", async () => {
    const hash = await sha256Hex(new Blob(["some image bytes"]));
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
  });

  it("produces the same hash for identical content", async () => {
    const a = await sha256Hex(new Blob(["duplicate"]));
    const b = await sha256Hex(new Blob(["duplicate"]));
    expect(a).toBe(b);
  });

  it("produces different hashes for different content", async () => {
    const a = await sha256Hex(new Blob(["one"]));
    const b = await sha256Hex(new Blob(["two"]));
    expect(a).not.toBe(b);
  });
});
