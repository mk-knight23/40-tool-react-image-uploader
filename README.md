# MK VisualVault

Local-first image workspace that runs entirely in your browser — crop, resize, compress, convert, clean, and organize images without uploading them anywhere.

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js&logoColor=white)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)

## Live

- **Production (target):** https://visualvault.mkazi.live — _DNS pending; not live yet._
- **Current deployment:** https://mk-visualvault.vercel.app

## What it does

MK VisualVault is a local-first image workspace. You crop, resize, compress, convert (PNG / JPEG / WebP, plus AVIF where the browser supports it), strip EXIF metadata, extract color palettes, and generate favicon sets — all in the browser. Nothing is uploaded. Every pixel operation runs on `canvas` / `OffscreenCanvas`, and your files live only in your own IndexedDB.

There's also an optional AI layer for things a deterministic tool can't do — alt-text, captions, tags, filename suggestions, and quality checks — which only ever runs when you explicitly ask for it, on a downscaled copy, and never stores anything server-side. The whole app works fully with no AI key configured; AI features just show a graceful "unavailable" state instead.

## Features

**Deterministic core (no key, no network, always works):**

- **Ingest** — drag-and-drop, file picker, or clipboard paste. Accepts PNG, JPEG, WebP, GIF, and AVIF.
- **Edit** — crop with aspect presets, rotate, flip, and resize by pixels, percentage, or preset.
- **Compress** — quality slider with a live output-size readout and byte delta so you can see the tradeoff.
- **Convert** — PNG, JPEG, and WebP always; AVIF only when the browser can actually encode it (feature-detected, never assumed).
- **Strip metadata** — detects EXIF / GPS / XMP / IPTC by parsing the file's own bytes, and guarantees removal via canvas re-encode.
- **Favicon generator** — a full set: multi-size PNGs, a valid multi-image `.ico`, and a ready `site.webmanifest` snippet.
- **Palette extraction** — deterministic median-cut color palette from any image.
- **Compare** — before/after view, plus undo/redo over the full operation history.
- **Batch export** — zip multiple exports at once (built with `fflate` in a worker, so large batches don't block the UI).
- **Library** (`/library`) — organize images with albums, tags, favorites, search, and SHA-256 duplicate detection.
- **Dashboard** (`/dashboard`) — real IndexedDB storage usage, quota, and recent activity.
- **History** (`/history`) — activity log and re-downloadable saved exports.
- **Settings** (`/settings`) — theme, export defaults, privacy toggles, and export / import / clear-all-data controls.

**Optional AI (only on explicit action, downscaled first, nothing stored):**

- Alt-text and image captions
- Tag and category suggestions for the library
- Descriptive filename suggestions (with a deterministic non-AI fallback that always works)
- Honest photo-quality assessment (sharpness, exposure, framing)
- Marketplace and social-post caption drafts

## Screenshots

Real captures of the running build (regenerate with `CAPTURE=1 pnpm e2e` — see `tests/e2e/capture.spec.ts`):

![The MK VisualVault editor with an image loaded](public/screenshots/tool.png)

![The MK VisualVault landing page](public/screenshots/home.png)

## Tech stack

- **Next.js (App Router)** — routing, server components, and the two stateless AI API routes.
- **TypeScript (strict)** — no `any` in application code.
- **Tailwind CSS v4** — styling and design tokens.
- **IndexedDB** (via `idb`) — the only place images live; local-first, per browser.
- **fflate** — client-side zip for batch export.
- **lucide-react** — icons.
- **Vercel AI Gateway** (via the `ai` SDK) — powers the optional AI features only.

No database. No object storage. No accounts. No signup.

## Project structure

```
src/
├── app/                        # Next.js App Router: routes, layouts, API
│   ├── layout.tsx              # Root layout: metadata base, theme boot, header/footer, consent + analytics
│   ├── page.tsx                # Landing page
│   ├── globals.css             # Tailwind v4 layers and design tokens
│   ├── loading.tsx             # Route-level loading UI
│   ├── error.tsx               # Route-level error boundary
│   ├── not-found.tsx           # 404 page
│   ├── opengraph-image.tsx     # Dynamic Open Graph image
│   ├── robots.ts               # Generated /robots.txt (disallows /api/)
│   ├── sitemap.ts              # Generated /sitemap.xml
│   ├── tool/                   # The editor workspace route
│   ├── library/                # Local library UI (page + client component)
│   ├── dashboard/              # Storage usage and activity (page + client)
│   ├── history/                # Activity log and saved exports (page + client)
│   ├── settings/               # Preferences, AI/BYOK, consent, data controls (page + client)
│   ├── api/ai/[capability]/    # Server AI endpoint (stream or structured object per capability)
│   ├── api/ai/status/          # Reports whether AI is configured
│   ├── guides/                 # Guides index + 8 how-to articles
│   ├── use-cases/              # Use-cases index + 5 audience pages
│   ├── docs/                   # Feature reference and keyboard shortcuts
│   ├── faq/                    # Common questions
│   ├── changelog/              # What actually shipped
│   ├── about/                  # Local-first rationale
│   ├── creator/                # About the maintainer
│   ├── open-source/            # License and contributing
│   ├── privacy/                # How local-first processing works
│   ├── terms/                  # Terms of use
│   ├── contact/                # How to reach the maintainer
│   └── cookies/                # Cookies and analytics control (page + client)
│
├── components/
│   ├── layout/                 # header, footer, brand-mark, page-shell, theme-toggle
│   ├── tool/                   # The editor UI
│   │   ├── workspace.tsx       # Editor shell: state, undo/redo, keyboard, export orchestration
│   │   ├── canvas-stage.tsx    # The canvas preview surface
│   │   ├── dropzone.tsx        # Drag-and-drop / picker / paste ingest surface
│   │   ├── contact-sheet.tsx   # Multi-image thumbnail strip
│   │   ├── controller.ts       # EditorController interface the panels talk to
│   │   ├── types.ts            # Editor session types
│   │   └── panels/             # transform, resize, export, favicon, palette, metadata, ai, field
│   ├── content/                # article-shell, use-case-shell, breadcrumb, prose
│   ├── analytics/              # consent-banner, view-tracker
│   ├── ads/                    # ad-slot (prepared but disabled by default)
│   └── ui/                     # button, toast
│
└── lib/
    ├── site.ts                 # Canonical site constants (name, URLs, contact email)
    ├── seo.ts                  # Per-page metadata + JSON-LD helpers
    ├── format.ts               # Byte formatting, slugify, and small string helpers
    ├── storage.ts              # Typed IndexedDB image store — the ONLY image store
    ├── prefs.ts                # Small local preferences store (never holds images)
    ├── consent.ts              # GTM consent lifecycle (script loads only after consent, in prod, with an id)
    ├── analytics.ts            # Consent-gated event tracking (no-op unless enabled)
    ├── zip.ts                  # fflate zip build/extract for batch export
    ├── imaging/                # The deterministic image engine
    │   ├── types.ts            # Formats, operations, accepted MIME types, limits
    │   ├── pipeline.ts         # Pure canvas pipeline: replays an operation list on the original bitmap
    │   ├── ingest.ts           # File → StoredImage ingest (decode, thumbnail, hash)
    │   ├── encode.ts           # Encode/decode + honest AVIF capability detection
    │   ├── exif.ts             # EXIF/GPS/XMP/IPTC detection by byte parsing
    │   ├── favicon.ts          # Favicon set generator (PNGs + .ico + manifest)
    │   ├── palette.ts          # Deterministic median-cut color palette
    │   ├── hash.ts             # SHA-256 content hash for duplicate detection
    │   └── history.ts          # Undo/redo as an immutable cursor over operations
    ├── ai/                     # The optional AI layer
    │   ├── catalog.ts          # Client-safe capability metadata and limits (no server imports)
    │   ├── capabilities.ts     # Per-capability system prompts and input shapes
    │   ├── config.ts           # Server-side AI config and env reading (never imported by the client)
    │   ├── handler.ts          # Route logic: validate, rate-limit, quota, model call
    │   ├── gateway.ts          # Resolves the AI Gateway model (default key/OIDC or BYOK)
    │   ├── client.ts           # Browser client for /api/ai/* (fetch, streaming, usage counter)
    │   ├── schemas.ts          # Zod input/output schemas (the only image field any route accepts)
    │   ├── fallback.ts         # Deterministic non-AI filename fallback (labeled, always works)
    │   ├── byok-store.ts       # Bring-your-own-key: stored locally, sent per-request, never persisted server-side
    │   ├── quota.ts            # Best-effort per-IP daily quota backstop
    │   ├── rate-limit.ts       # Best-effort per-IP token bucket
    │   ├── net.ts              # Best-effort client IP for throttling keys
    │   ├── downscale.ts        # Downscales + JPEG-encodes an image before anything leaves the browser
    │   └── errors.ts           # Stable AI error codes shared with the client
    └── content/                # guides.ts and use-cases.ts registries (drive index pages, sitemap, JSON-LD)
```

## Documentation

Deeper reference docs live in [`docs/`](docs/):

- [ARCHITECTURE.md](docs/ARCHITECTURE.md) — system design and module boundaries.
- [AI_ARCHITECTURE.md](docs/AI_ARCHITECTURE.md) — how the optional AI layer works end to end.
- [DATABASE.md](docs/DATABASE.md) — the IndexedDB schema and versioning.
- [PRIVACY.md](docs/PRIVACY.md) — the local-first privacy model in detail.
- [SECURITY.md](docs/SECURITY.md) — security posture, CSP, and reporting.
- [DEPLOYMENT.md](docs/DEPLOYMENT.md) — the full deploy runbook and verification checklist.
- [TEST_REPORT.md](docs/TEST_REPORT.md) — test suite breakdown and coverage.
- [PRODUCT_SPEC.md](docs/PRODUCT_SPEC.md) — the v2 product scope.
- [DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) — the visual system and tokens.
- [SEO_PLAN.md](docs/SEO_PLAN.md) · [ANALYTICS_PLAN.md](docs/ANALYTICS_PLAN.md) · [MONETIZATION_PLAN.md](docs/MONETIZATION_PLAN.md) — growth surfaces.
- [AUDIT.md](docs/AUDIT.md) — the honest findings from the v1 app that this rebuild replaced.

## Getting started

**Prerequisites:** Node 20+ and [pnpm](https://pnpm.io).

```bash
pnpm i          # install dependencies
pnpm dev        # start the dev server (http://localhost:3000)
pnpm build      # production build
pnpm start      # serve the production build
pnpm test       # run the unit tests (vitest)
```

Other useful scripts:

```bash
pnpm typecheck        # tsc --noEmit
pnpm lint             # eslint src
pnpm test:coverage    # unit tests with coverage
pnpm e2e              # Playwright smoke (first run: pnpm e2e:install)
```

## Environment variables

Copy `.env.example` to `.env.local` to customize. **Every variable is optional — the app builds and the tool works fully with none set.** Without any AI credential, the AI features simply show a graceful "unavailable" fallback; everything else is unaffected.

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | No | Canonical origin for SEO (metadata base, canonical URLs, sitemap, robots). Defaults to `https://visualvault.mkazi.live`. |
| `NEXT_PUBLIC_GTM_ID` | No | Google Tag Manager container ID. Unset ⇒ no analytics script loads and `track()` is a no-op. Analytics also require a production build and explicit user consent. |
| `NEXT_PUBLIC_ADSENSE_ENABLED` | No | Prepared-but-disabled ad flag. `false` by default; no ad script loads while false. |
| `AI_GATEWAY_API_KEY` | No | Auth for the AI Gateway (server-side). Unset ⇒ AI routes return a clean `ai_unavailable`. On Vercel, OIDC usually provides this automatically at deploy time, so you can leave it unset there. |
| `AI_MODEL` | No | Fast-tier gateway model string. Defaults to `anthropic/claude-haiku-4.5`. Swap models without a code change. |
| `AI_MODEL_QUALITY` | No | Quality-tier gateway model string. Defaults to `anthropic/claude-sonnet-4.5`. |

## Privacy

MK VisualVault is local-first by design:

- **Image bytes never leave your browser** for any core operation. Decoding, cropping, resizing, compressing, converting, metadata stripping, palette extraction, favicon generation, and hashing all run on `canvas` / `OffscreenCanvas` locally.
- **Your files live only in your own IndexedDB** on your device. There is no upload, no server storage, no account, and no cloud copy.
- **The only exception is an AI request you explicitly trigger.** Even then, the image is downscaled and re-encoded first, sent to a same-origin `/api/ai/*` route, and never stored server-side.
- **Analytics are off unless you opt in** — they require a production build, a configured GTM ID, and your explicit consent, all three.

See [docs/PRIVACY.md](docs/PRIVACY.md) for the full model.

## Deployment & launch guide

### Recommended platform: Vercel

Vercel is the path this project uses, because it fits a Next.js App Router app with the least friction:

- It's the native host for Next.js — `next build` is the framework preset, no custom config needed.
- The free tier is enough for this app (no database or object storage to provision).
- The two AI routes under `/api/ai/*` run as serverless functions out of the box, and Vercel OIDC supplies AI Gateway auth on deploy, so you often need no AI key at all.
- Every branch and pull request gets a preview deploy automatically.

Netlify and Cloudflare Pages both run this app too, but Vercel is the documented path below.

### Deploy it

1. **Fork or clone** this repository.
2. **Import the project into Vercel** (New Project → import the repo). Vercel auto-detects Next.js.
3. **Set environment variables** in the Vercel project settings if you want to customize anything — all are optional (see the table above). For AI on Vercel you usually need none, thanks to OIDC.
4. **Deploy.** Vercel builds with `next build` and serves automatically. You get a `*.vercel.app` URL immediately.

### Attach the custom domain (visualvault.mkazi.live)

1. In the Vercel project, go to **Settings → Domains** and add `visualvault.mkazi.live`.
2. At the DNS provider (**Cloudflare**, where `mkazi.live` is managed), add the record Vercel asks for:
   ```
   A   visualvault   76.76.21.21
   ```
   (i.e. `A  visualvault.mkazi.live  →  76.76.21.21`). If the record is proxied in Cloudflare, set it to **DNS only** (grey cloud) so Vercel can issue the certificate.
3. **SSL issues automatically** once DNS resolves — Vercel provisions the certificate for you. No further action needed.
4. Set `NEXT_PUBLIC_SITE_URL=https://visualvault.mkazi.live` in the Vercel production environment so canonical URLs, the sitemap, and robots use the real origin.

### Future: a standalone domain (mkvisualvault.com)

If the project graduates to its own apex domain, the candidate is **mkvisualvault.com**:

1. Register the domain, then add both `mkvisualvault.com` and `www.mkvisualvault.com` in **Vercel → Settings → Domains** and follow Vercel's DNS instructions (apex `A` record to `76.76.21.21`, `www` as a `CNAME` to Vercel).
2. Point `mkvisualvault.com` at the same Vercel project and make it the primary domain.
3. Keep `visualvault.mkazi.live` attached but set it to **redirect** to the new apex domain in Vercel's domain settings, so old links keep working.
4. Update `NEXT_PUBLIC_SITE_URL` to the new origin so SEO metadata follows the move.

The full runbook, env matrix, and post-deploy verification checklist are in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Roadmap

Honest near-term items:

- Wire up an AI Gateway key / OIDC in the production deploy so the optional AI features are live end to end.
- Attach the `visualvault.mkazi.live` custom domain (DNS is still pending).
- Expand the guides and use-cases content hub.
- More export presets and a few additional deterministic tools.

Larger, opt-in ideas (each would get its own privacy review): cross-device sync/sharing and more AI capabilities.

## About the creator

**Kazi Musharraf** — AI Engineer · Full-Stack Developer · Open-Source Builder.

- GitHub: https://github.com/mk-knight23
- Portfolio: https://www.mkazi.live

## License

MIT © 2026 Kazi Musharraf. See [LICENSE](LICENSE).

---

Built and maintained by Kazi Musharraf. Open source for everyone.
