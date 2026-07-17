# MK VisualVault

Local-first image toolkit in the browser. Crop, resize, compress, convert, clean, and organize
images without uploading them anywhere. Every pixel operation runs in your browser via
canvas/OffscreenCanvas; files persist only in your own IndexedDB.

- Target domain: https://visualvault.mkazi.live
- Repo: https://github.com/mk-knight23/40-tool-react-image-uploader

## Screenshots

Real captures of the running production build (regenerate with
`CAPTURE=1 pnpm e2e` — see `tests/e2e/capture.spec.ts`):

![The MK VisualVault editor with an image loaded](public/screenshots/tool.png)

![The MK VisualVault landing page](public/screenshots/home.png)

## Status

v2 rebuild on branch `rebuild/v2`. The v1 app (a React/Vite gallery with a dead Firebase backend
and a cosmetic editor) has been fully replaced. The deterministic core works end-to-end in the
browser with no keys configured, the content/SEO/analytics surfaces are in place, and the test +
CI layer is complete. See `AUDIT.md` for the honest v1 findings, `PRODUCT_SPEC.md` for the v2
scope, `ARCHITECTURE.md` for the design, and `DESIGN_SYSTEM.md` for the visual system.

**Working now:** ingest (drag-drop / picker / paste), crop, rotate, flip, resize, compress with
live size readout, PNG/JPEG/WebP/AVIF convert (AVIF feature-detected), EXIF detection + removal,
favicon generator, palette extraction, before/after compare, undo/redo, batch zip export, the
IndexedDB library (albums, tags, favorites, search, duplicate detection, storage dashboard),
optional AI assists (`/api/ai/*`, graceful when no key is configured), the full guides/use-cases
content hub, consent-gated analytics, and the SEO baseline.

**Orchestrator-owned (not done here):** production deployment and live verification, and any
custom-domain/DNS attachment (STANDARDS §14). Live analytics stay inert until a `NEXT_PUBLIC_GTM_ID`
is set in a production deploy.

## Features

- **Editor** (`/tool`): all image operations run locally via canvas/OffscreenCanvas.
- **Library** (`/library`): organize images with albums, tags, favorites, search, and dedupe.
- **Dashboard** (`/dashboard`): real storage usage, quota, and recent activity.
- **History** (`/history`): activity log and re-downloadable saved exports.
- **Settings** (`/settings`): theme, export defaults, privacy toggles, export/import/clear data.

## Stack

Next.js (App Router) · TypeScript strict · Tailwind CSS v4 · IndexedDB (`idb`) · `fflate` ·
lucide-react. No server database, no cloud storage, no accounts.

## Develop

```bash
pnpm install
pnpm dev            # dev server
pnpm typecheck      # tsc --noEmit
pnpm lint           # eslint src
pnpm test           # vitest run (unit)
pnpm test:coverage  # vitest run --coverage
pnpm build          # production build
pnpm start -p 3104  # serve the production build
pnpm e2e            # playwright smoke (starts next start on port 3104)
```

First-time e2e setup downloads the browser: `pnpm exec playwright install chromium`.

## Testing

- **Unit (Vitest):** 28 files, 165 tests covering the pure logic — imaging
  parsers/generators/simulators, storage (via fake-indexeddb), AI schemas/quota/
  rate-limit/errors, analytics no-op, content registries, and the `Button`
  (@testing-library/react). Core library coverage is ~84% lines (`src/lib`), 100%
  for content and the EXIF parser, 87% branches overall. Canvas- and browser-only
  modules are covered by the e2e smoke instead.
- **E2E (Playwright, Chromium, port 3104):** landing render, the deterministic
  primary flow (upload → rotate → keyboard undo), a mobile viewport with an
  overflow + console-error check, and a keyboard-focus pass.
- **CI:** `.github/workflows/ci.yml` runs typecheck, lint, vitest, and build, plus
  a gitleaks secret scan, a non-blocking `pnpm audit`, and the Playwright smoke.

Full command output and the coverage table are in `TEST_REPORT.md`.

## Documentation

`ARCHITECTURE.md` · `AI_ARCHITECTURE.md` · `DATABASE.md` · `PRIVACY.md` ·
`SECURITY.md` · `SEO_PLAN.md` · `ANALYTICS_PLAN.md` · `MONETIZATION_PLAN.md` ·
`DEPLOYMENT.md` · `TEST_REPORT.md` · `CHANGELOG.md` · `PRODUCT_SPEC.md` ·
`DESIGN_SYSTEM.md` · `AUDIT.md`.

## Environment

Copy `.env.example` to `.env.local` to customize. All variables are optional; the app runs fully
without any of them.

- `NEXT_PUBLIC_SITE_URL` — canonical origin for SEO (default `https://visualvault.mkazi.live`).
- `NEXT_PUBLIC_GTM_ID` — Google Tag Manager ID; unset disables analytics entirely.
- `NEXT_PUBLIC_ADSENSE_ENABLED` — reserved ad flag; off by default.
- `AI_GATEWAY_API_KEY` — AI Gateway auth (server); on Vercel, OIDC provides this on deploy.
- `AI_MODEL` / `AI_MODEL_QUALITY` — gateway model strings; swap models without code changes.

Without any AI credential the app still builds and the tool works fully in its deterministic path;
AI routes return a clean "AI unavailable" response.

## Deployment

Standard Next.js app — deploy on Vercel (or any host running `next build` + `next start`). No
database or object storage to provision. Deployment and DNS are orchestrator-owned; the full
runbook, env matrix, and post-deploy verification checklist are in `DEPLOYMENT.md`.

## Privacy

All image processing is local. No image bytes leave the browser except optional AI assists the
user explicitly triggers per action (downscaled first, never stored server-side). Full details in
`PRIVACY.md` and `PRODUCT_SPEC.md` §3.

## Roadmap

v1-scope is complete for this phase. Post-launch candidates (opt-in, each with its own privacy
review): cross-device sync/sharing, more AI capabilities, and additional export presets. Planned
work lives in the repository issues, not in `CHANGELOG.md`.

## Author

**Kazi Musharraf** — AI Engineer · Full-Stack Developer · Open-Source Builder
GitHub: https://github.com/mk-knight23 · Portfolio: https://www.mkazi.live

## License

MIT © 2026 Kazi Musharraf
