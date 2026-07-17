import "@testing-library/jest-dom/vitest";
import { beforeEach } from "vitest";

/**
 * jsdom in this setup does not ship a Web Storage implementation, so modules
 * that read `localStorage`/`sessionStorage` (prefs, consent) would otherwise
 * throw. Install a minimal in-memory Storage and reset it before each test so
 * suites stay isolated. Node-environment test files skip this (no `window`).
 */
if (typeof window !== "undefined" && typeof window.localStorage === "undefined") {
  class MemoryStorage implements Storage {
    private store = new Map<string, string>();
    get length(): number {
      return this.store.size;
    }
    clear(): void {
      this.store.clear();
    }
    getItem(key: string): string | null {
      return this.store.has(key) ? this.store.get(key)! : null;
    }
    key(index: number): string | null {
      return [...this.store.keys()][index] ?? null;
    }
    removeItem(key: string): void {
      this.store.delete(key);
    }
    setItem(key: string, value: string): void {
      this.store.set(key, String(value));
    }
  }

  const local = new MemoryStorage();
  const session = new MemoryStorage();
  Object.defineProperty(window, "localStorage", { value: local, configurable: true });
  Object.defineProperty(window, "sessionStorage", { value: session, configurable: true });
  Object.defineProperty(globalThis, "localStorage", { value: local, configurable: true });
  Object.defineProperty(globalThis, "sessionStorage", { value: session, configurable: true });

  beforeEach(() => {
    local.clear();
    session.clear();
  });
}
