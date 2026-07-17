# MK VisualVault

Local-first image toolkit in the browser. Crop, resize, compress, convert, clean, and organize
images without uploading them anywhere. Every pixel operation runs in your browser via
canvas/OffscreenCanvas; files persist only in your own IndexedDB.

- Target domain: https://visualvault.mkazi.live
- Repo: https://github.com/mk-knight23/40-tool-react-image-uploader

## Status

v2 rebuild on branch `rebuild/v2`. The v1 app (a React/Vite gallery with a dead Firebase backend
and a cosmetic editor) has been fully replaced. The deterministic core is implemented and works
end-to-end in the browser with no keys configured. See `AUDIT.md` for the honest v1 findings,
`PRODUCT_SPEC.md` for the v2 scope, and `DESIGN_SYSTEM.md` for the design system.

**Working now:** ingest (drag-drop / picker / paste), crop, rotate, flip, resize, compress with
live size readout, PNG/JPEG/WebP/AVIF convert (AVIF feature-detected), EXIF detection + removal,
favicon generator, palette extraction, before/after compare, undo/redo, batch zip export, and the
IndexedDB library (albums, tags, favorites, search, duplicate detection, storage dashboard).

**Not yet in this build:** AI assists (`/api/ai/*`), the full guides/use-cases content hub, the
cookie-consent/GTM wiring, and the automated test suite — tracked for later stages.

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
pnpm dev        # dev server
pnpm typecheck  # tsc --noEmit
pnpm lint       # eslint src
pnpm build      # production build
pnpm start -p 3104   # serve the production build
```

## Environment

Copy `.env.example` to `.env.local` to customize. All variables are optional; the app runs fully
without any of them.

- `NEXT_PUBLIC_SITE_URL` — canonical origin for SEO (default `https://visualvault.mkazi.live`).
- `NEXT_PUBLIC_GTM_ID` — Google Tag Manager ID; unset disables analytics entirely.
- `NEXT_PUBLIC_ADSENSE_ENABLED` — reserved ad flag; off by default.

## Privacy

All image processing is local. No image bytes leave the browser except optional AI assists the
user explicitly triggers per action (never stored server-side). Details in `PRODUCT_SPEC.md` §3.

## Author

**Kazi Musharraf** — AI Engineer · Full-Stack Developer · Open-Source Builder
GitHub: https://github.com/mk-knight23 · Portfolio: https://www.mkazi.live

## License

MIT © 2026 Kazi Musharraf
