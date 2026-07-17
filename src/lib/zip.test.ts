import { describe, it, expect } from "vitest";
import { createZip, readZip, uniqueName } from "./zip";

describe("createZip / readZip round-trip", () => {
  it("stores each file and reads the original bytes back out", async () => {
    const alpha = Uint8Array.from([1, 2, 3, 4]);
    const beta = Uint8Array.from([9, 8, 7]);

    const blob = await createZip([
      { name: "alpha.bin", data: alpha },
      { name: "beta.bin", data: beta },
    ]);
    const unzipped = await readZip(new Uint8Array(await blob.arrayBuffer()));

    expect(blob.type).toBe("application/zip");
    expect(Array.from(unzipped["alpha.bin"])).toEqual([1, 2, 3, 4]);
    expect(Array.from(unzipped["beta.bin"])).toEqual([9, 8, 7]);
  });

  it("deduplicates colliding entry names inside the archive", async () => {
    const blob = await createZip([
      { name: "photo.png", data: Uint8Array.from([1]) },
      { name: "photo.png", data: Uint8Array.from([2]) },
    ]);
    const unzipped = await readZip(new Uint8Array(await blob.arrayBuffer()));

    expect(Object.keys(unzipped).sort()).toEqual(["photo-2.png", "photo.png"]);
  });

  it("round-trips deflate-compressed entries as well as stored ones", async () => {
    const payload = new Uint8Array(256).fill(42);
    const blob = await createZip([{ name: "flat.bin", data: payload, compress: true }]);
    const unzipped = await readZip(new Uint8Array(await blob.arrayBuffer()));

    expect(Array.from(unzipped["flat.bin"])).toEqual(Array.from(payload));
  });
});

describe("uniqueName", () => {
  it("returns the name unchanged when unused", () => {
    const used = new Set<string>();
    expect(uniqueName(used, "photo.png")).toBe("photo.png");
    expect(used.has("photo.png")).toBe(true);
  });

  it("suffixes a counter before the extension on collision", () => {
    const used = new Set<string>(["photo.png"]);
    expect(uniqueName(used, "photo.png")).toBe("photo-2.png");
  });

  it("keeps incrementing until it finds a free name", () => {
    const used = new Set<string>(["photo.png", "photo-2.png"]);
    expect(uniqueName(used, "photo.png")).toBe("photo-3.png");
  });

  it("handles names without an extension", () => {
    const used = new Set<string>(["README"]);
    expect(uniqueName(used, "README")).toBe("README-2");
  });
});
