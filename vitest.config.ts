import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

/**
 * Unit-test config (STANDARDS §1). Default environment is `node`; DOM-dependent
 * suites opt into jsdom with a `// @vitest-environment jsdom` docblock so the
 * fast pure-logic tests aren't slowed by a DOM per file. JSX uses the automatic
 * runtime via esbuild, so no extra Vite React plugin is needed for the small
 * component test.
 */
export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  esbuild: {
    jsx: "automatic",
  },
  test: {
    globals: true,
    environment: "node",
    include: ["src/**/*.test.{ts,tsx}"],
    setupFiles: ["./vitest.setup.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "text-summary", "json-summary"],
      include: ["src/lib/**/*.ts", "src/components/ui/**/*.tsx"],
      exclude: ["src/**/*.test.{ts,tsx}", "src/lib/**/types.ts"],
    },
  },
});
