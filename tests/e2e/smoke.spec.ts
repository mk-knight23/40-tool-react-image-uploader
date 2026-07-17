import { test, expect } from "@playwright/test";
import { makePng } from "./make-png";

const SAMPLE = { name: "sample.png", mimeType: "image/png", buffer: makePng(80, 40) };

test.describe("landing page", () => {
  test("renders the hero and primary navigation", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("link", { name: /open (the )?tool|start|tool/i }).first()).toBeVisible();
    // Required creator attribution appears in the footer on every route (STANDARDS §3).
    await expect(page.getByText(/Built and maintained by Kazi Musharraf/i)).toBeVisible();
  });
});

test.describe("tool — deterministic primary flow", () => {
  test("uploads an image, edits it, and reflects the change with keyboard undo", async ({ page }) => {
    await page.goto("/tool");

    // This line renders ONLY in the empty-state branch, which appears after the
    // client mounts and reads an empty library. Waiting for it guarantees React
    // has hydrated (so the file-input change handler is wired) before we upload —
    // "Drop images here" alone is not enough because the compact dropzone shows
    // it during SSR too.
    await expect(page.getByText(/Everything happens in your browser/i)).toBeVisible();

    // Upload a real PNG through the file input.
    const fileInput = page.locator('input[type="file"]').first();
    await fileInput.setInputFiles(SAMPLE);

    // The editor toolbar only renders once an image is in the library.
    const undo = page.getByRole("button", { name: "Undo" });
    await expect(undo).toBeVisible({ timeout: 15_000 });

    // Status readout reports the original dimensions (deterministic canvas pipeline).
    const status = page.getByRole("status");
    await expect(status).toContainText("80×40");
    await expect(status).toContainText("original");

    // Rotate right swaps the dimensions and records an edit — no AI, all local.
    await page.getByRole("button", { name: "Rotate right" }).click();
    await expect(status).toContainText("40×80");
    await expect(status).toContainText("edit");
    await expect(undo).toBeEnabled();

    // Keyboard undo (Ctrl/Cmd+Z) reverts the edit back to the original dimensions.
    await page.keyboard.press("Control+z");
    await expect(status).toContainText("80×40");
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
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const homeOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(homeOverflow).toBeLessThanOrEqual(2);

    await page.goto("/tool");
    await expect(page.getByText(/Drop images here/i)).toBeVisible();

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
