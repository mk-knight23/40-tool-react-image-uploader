# Architecture — MK VisualVault

MK VisualVault is a local-first image toolkit. Every pixel operation happens in
the browser on a `<canvas>`; the only persistence is the user's own IndexedDB.
There is no application server for user data — the Next.js server renders pages
and hosts optional AI routes that stream text, never image storage. This
document explains how the pieces fit together. See `PRODUCT_SPEC.md` for scope,
`DESIGN_SYSTEM.md` for the visual system, `AI_ARCHITECTURE.md` for the AI layer,
and `DATABASE.md` for the (deliberate) absence of a server database.

## Stack

- **Next.js 16** (App Router, `src/` directory) with **TypeScript strict**.
- **Tailwind CSS v4** + **lucide-react** icons. No other UI kit.
- **idb** for a typed IndexedDB wrapper; **fflate** for zip export (web workers).
- **zod** for all API input validation.
- **ai** (Vercel AI SDK v6) with gateway model strings for optional AI features.
- **Vitest** (+ @testing-library/react, fake-indexeddb) and **Playwright** for tests.

## Directory map

```
src/
  app/                      # App Router routes (one folder per page)
    page.tsx                # landing
    tool/                   # the editor workspace route
    library/ dashboard/ history/ settings/
    guides/ use-cases/ docs/ faq/ ...  # content + policy pages
    api/ai/[capability]/    # POST AI capability route (stream/object)
    api/ai/status/          # GET availability probe
    sitemap.ts robots.ts opengraph-image.tsx  # SEO surfaces
    layout.tsx error.tsx not-found.tsx loading.tsx
  components/
    layout/                 # header, footer, page-shell, theme-toggle, brand-mark
    tool/                   # workspace, controller, canvas-stage, contact-sheet,
      panels/               #   dropzone + transform/resize/export/metadata/
                            #   palette/favicon/ai panels
    content/                # article-shell, prose, breadcrumb, use-case-shell
    analytics/              # consent-banner, view-tracker
    ui/                     # button, toast
    ads/                    # ad-slot (disabled by flag)
  lib/
    imaging/                # pipeline, encode, exif, favicon, palette, hash,
                            #   ingest, history, types
    ai/                     # catalog, capabilities, schemas, config, client,
                            #   gateway, handler, quota, rate-limit, errors,
                            #   fallback, downscale, net, byok-store
    content/                # guides + use-cases registries
    storage.ts analytics.ts consent.ts prefs.ts seo.ts site.ts format.ts zip.ts
```

## Core principle: non-destructive, deterministic editing

The editor never mutates the decoded original. An edit is an immutable
`Operation` (`crop | rotate | flip | resize`, `src/lib/imaging/types.ts`). The
session holds an `EditHistory` — an op list plus a cursor (`imaging/history.ts`).
Undo/redo just move the cursor; pushing an op after an undo truncates the redo
tail. Rendering is a pure replay of the applied ops against the original
`ImageBitmap` (`imaging/pipeline.ts`), so the same inputs always yield the same
output. `pipelineDims` computes result dimensions without rendering (used for the
live status readout), which is why it is unit-tested independently of canvas.

```
File → decodeImage() → ImageBitmap (cached)
                         │
   EditHistory (ops) ────┤
                         ▼
              renderPipeline() → HTMLCanvasElement
                         │
             encodeCanvas(format, quality) → Blob → download / saveExport()
```

Resizing steps down by halves for large downscales to avoid aliasing. Encoding
(`imaging/encode.ts`) feature-detects AVIF by actually checking the produced
blob's MIME type and throws rather than shipping a mislabeled format. JPEG
flattens alpha onto a background colour.

## Supporting imaging modules

- **exif.ts** — a byte-level parser for JPEG (APP1 EXIF/XMP, APP13 IPTC), PNG (`eXIf`, XMP `iTXt`), and WebP (EXIF/XMP chunks). It *verifies* metadata presence/removal; removal itself is guaranteed by the canvas re-encode.
- **palette.ts** — deterministic median-cut quantization over a ≤96px downscale.
- **favicon.ts** — builds a multi-image `.ico` (PNG-payload entries) plus the PNG set and a manifest snippet, zipped via `zip.ts`.
- **hash.ts** — SHA-256 content hash for duplicate detection on import.
- **ingest.ts** — validates type/size, decodes, hashes, thumbnails, and returns per-file results so a batch continues past a bad file.

## Persistence

`src/lib/storage.ts` is the single typed IndexedDB module (stores: `images`,
`albums`, `activity`, `exports`), opened once and cached. Originals are stored
byte-identical; thumbnails are regenerable previews. Tiny preferences (default
format/quality, history toggle, consent) live in `localStorage` via `prefs.ts` —
never image data. The activity log is capped at 500 entries. Export/import moves
a manifest + files (zip) and dedupes by content hash on restore.

## Optional AI layer

AI is additive and degrades cleanly. A capability request flows:

```
client downscales canvas → JPEG data URL (≤1024px)   [downscale.ts]
   → POST /api/ai/<capability>
      → zod validate (strict, size-bounded)           [schemas.ts]
      → per-IP token bucket + daily quota             [rate-limit.ts, quota.ts]
      → gateway model string via AI SDK v6            [gateway.ts, handler.ts]
      → streamText / generateObject
   → typed result or a safe { error: { code } }       [errors.ts]
```

If no gateway credential is present (and the user supplied no BYOK key), the
route returns `ai_unavailable` and the UI shows an honest non-AI state — with a
deterministic local fallback where one exists (e.g. `fallback.deterministicFilename`).
BYOK keys are held only in the browser's IndexedDB (`byok-store.ts`) and sent
per-request as `x-byok-key`; they are never logged or stored server-side.
Details and the exact model config env vars are in `AI_ARCHITECTURE.md`.

## Rendering & SEO

Content pages are React Server Components with per-page `metadata` (canonical via
`metadataBase`, OG/Twitter). `lib/seo.ts` builds JSON-LD (`WebApplication`,
`Article`, `BreadcrumbList`, `FAQPage`, `Person`). The tool workspace and its
panels are client components (`"use client"`) because they own canvas and
IndexedDB state. `sitemap.ts`/`robots.ts` and `opengraph-image.tsx` are
generated at build; the OG image uses `next/og` with no external fetch.

## Security headers

`next.config.ts` sets a CSP (self + GTM only), HSTS, `X-Content-Type-Options`,
`Referrer-Policy`, `Permissions-Policy` (camera/mic/geo denied), and
`X-Frame-Options: DENY`. `worker-src blob:` is allowed for fflate; `img-src`
allows `blob:`/`data:` for local previews. See `SECURITY.md`.

## Key decisions

- **Local-first, no server DB.** User files are genuinely not needed server-side; this removes a whole class of privacy, cost, and ops concerns. See `DATABASE.md`.
- **Operation list over pixel buffers.** Enables free undo/redo, cheap re-render, and deterministic output.
- **Config-as-env for AI models.** Model ids are gateway strings behind `AI_MODEL`/`AI_MODEL_QUALITY`, so a catalog change is an env fix, not a code change.
- **Honest capability detection.** AVIF support and metadata cleanliness are checked against real output, never assumed.
