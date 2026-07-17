// @vitest-environment jsdom
import "fake-indexeddb/auto";
import { describe, it, expect, beforeEach } from "vitest";
import { getByokKey, setByokKey, clearByokKey } from "./byok-store";

beforeEach(async () => {
  await clearByokKey();
});

describe("byok key store", () => {
  it("returns null when no key has been stored", async () => {
    expect(await getByokKey()).toBeNull();
  });

  it("stores a key and reads it back, trimmed", async () => {
    await setByokKey("  my-secret-key  ");
    expect(await getByokKey()).toBe("my-secret-key");
  });

  it("treats an empty stored value as no key", async () => {
    await setByokKey("");
    expect(await getByokKey()).toBeNull();
  });

  it("clears a stored key", async () => {
    await setByokKey("temp");
    await clearByokKey();
    expect(await getByokKey()).toBeNull();
  });
});
