/**
 * Bring-your-own-key storage (STANDARDS §10). The key is held locally in the
 * browser's IndexedDB and sent per-request as the `x-byok-key` header. It never
 * touches the server's storage or logs — the server uses it only to construct
 * that one request's gateway provider (see gateway.ts).
 *
 * This lives in its own small database so it is fully independent of the image
 * library store (src/lib/storage.ts) and its schema versioning.
 */
import { openDB, type IDBPDatabase } from "idb";

const DB_NAME = "mk-visualvault-ai";
const DB_VERSION = 1;
const STORE = "kv";
const KEY = "byok";

let dbPromise: Promise<IDBPDatabase> | null = null;

function getDb(): Promise<IDBPDatabase> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("IndexedDB is only available in the browser"));
  }
  dbPromise ??= openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      db.createObjectStore(STORE);
    },
  });
  return dbPromise;
}

export async function getByokKey(): Promise<string | null> {
  try {
    const db = await getDb();
    const value = await db.get(STORE, KEY);
    return typeof value === "string" && value.length > 0 ? value : null;
  } catch {
    return null;
  }
}

export async function setByokKey(key: string): Promise<void> {
  const db = await getDb();
  await db.put(STORE, key.trim(), KEY);
}

export async function clearByokKey(): Promise<void> {
  try {
    const db = await getDb();
    await db.delete(STORE, KEY);
  } catch {
    // Nothing stored / storage unavailable — treated as already cleared.
  }
}
