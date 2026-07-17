# MK VisualVault

Local-first image toolkit in the browser. Crop, resize, compress, convert, clean, and organize
images without uploading them anywhere. Every pixel operation runs in your browser via
canvas/OffscreenCanvas; files persist only in your own IndexedDB.

- Target domain: https://visualvault.mkazi.live
- Repo: https://github.com/mk-knight23/40-tool-react-image-uploader

## Status

v2 rebuild in progress on branch `rebuild/v2`. The v1 app (a React/Vite gallery with a dead
Firebase backend and a cosmetic editor) has been removed; see `AUDIT.md` for the honest v1
findings, `PRODUCT_SPEC.md` for the v2 scope, and `DESIGN_SYSTEM.md` for the design system.

## Stack

Next.js (App Router) · TypeScript strict · Tailwind CSS v4 · IndexedDB (`idb`) · `fflate` ·
lucide-react. No server database, no cloud storage, no accounts.

## Develop

```bash
pnpm install
pnpm dev        # dev server
pnpm typecheck  # tsc --noEmit
pnpm lint
pnpm build
```

## Privacy

All image processing is local. No image bytes leave the browser except optional AI assists the
user explicitly triggers per action (never stored server-side). Details in `PRODUCT_SPEC.md` §3.

## Author

**Kazi Musharraf** — AI Engineer · Full-Stack Developer · Open-Source Builder
GitHub: https://github.com/mk-knight23 · Portfolio: https://www.mkazi.live

## License

MIT © 2026 Kazi Musharraf
