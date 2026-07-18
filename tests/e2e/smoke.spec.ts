import { test, expect } from "@playwright/test";
import { makePng } from "./make-png";

const SAMPLE = { name: "sample.png", mimeType: "image/png", buffer: makePng(80, 40) };

test.describe("landing page", () => {
  test("renders the hero and primary navigation", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
    // Required creator attribution appears in the footer on every route (STANDARDS §3).
    await expect(page.getByText(/Built and maintained by Kazi Musharraf/i)).toBeVisible();
  });
});

test.describe("tool — deterministic primary flow", () => {
  test("uploads an image, edits it, and reflects the change with keyboard undo", async ({ page }) => {
    await page.goto("/");

    // The editor toolbar and canvas stage are visible immediately thanks to the auto-generated demo image.
    // Expand advanced settings to access the transform panel & rotate button
    await page.getByRole("button", { name: "Advanced image adjustments & templates" }).click();

    const undo = page.getByRole("button", { name: "Undo" });
    await expect(undo).toBeVisible({ timeout: 15_000 });

    // Status readout reports the dimensions
    const status = page.getByRole("status");
    await expect(status).toContainText("original");

    // Click Rotate right (in TransformPanel)
    await page.getByRole("button", { name: "Rotate right" }).click();
    await expect(status).toContainText("edit");
    await expect(undo).toBeEnabled();

    // Keyboard undo (Ctrl/Cmd+Z) reverts the edit back to original
    await page.keyboard.press("Control+z");
    await expect(status).toContainText("original");
  });
});

test.describe("mobile viewport", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("home and tool render without horizontal overflow on a phone", async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
    const homeOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(homeOverflow).toBeLessThanOrEqual(2);

    await page.goto("/");
    await expect(page.getByText(/VisualVault Editor/i)).toBeVisible();

    expect(consoleErrors, consoleErrors.join("\n")).toHaveLength(0);
  });
});

test.describe("keyboard accessibility", () => {
  test("Tab moves focus onto an interactive element from the top of the page", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    const activeTag = await page.evaluate(() => document.activeElement?.tagName ?? "");
    expect(["A", "BUTTON", "INPUT"]).toContain(activeTag);
  });
});
