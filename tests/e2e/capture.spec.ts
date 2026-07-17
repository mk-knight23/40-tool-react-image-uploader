import { test, expect } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { makeGradientPng } from "./make-png";

/**
 * Screenshot generation for the README. Skipped by default so a normal `pnpm
 * e2e` (and CI) never rewrites committed binaries; run with CAPTURE=1 to
 * regenerate. The images are real captures of the running production build.
 */
const capture = process.env.CAPTURE === "1";
const outDir = resolve(process.cwd(), "public/screenshots");

test.describe("README screenshots", () => {
  test.skip(!capture, "set CAPTURE=1 to regenerate README screenshots");
  test.use({ viewport: { width: 1280, height: 800 } });

  test("home hero", async ({ page }) => {
    mkdirSync(outDir, { recursive: true });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.screenshot({ path: resolve(outDir, "home.png") });
  });

  test("tool editor with an image loaded", async ({ page }) => {
    mkdirSync(outDir, { recursive: true });
    await page.goto("/tool");
    await expect(page.getByText(/Drop images here/i)).toBeVisible();
    await page.locator('input[type="file"]').first().setInputFiles({
      name: "gradient.png",
      mimeType: "image/png",
      buffer: makeGradientPng(1200, 800),
    });
    await expect(page.getByRole("button", { name: "Undo" })).toBeVisible({ timeout: 15_000 });
    // Let the canvas paint before capturing.
    await page.waitForTimeout(600);
    await page.screenshot({ path: resolve(outDir, "tool.png") });
  });
});
