# PRODUCT_SPEC.md — MK VisualVault v2

Local-first image toolkit in the browser. Crop, resize, compress, convert, clean, and organize
images without uploading them anywhere. Built by Kazi Musharraf, open source (MIT).

- Target domain: https://visualvault.mkazi.live
- Repo: https://github.com/mk-knight23/40-tool-react-image-uploader
- Stack: Next.js App Router, TypeScript strict, Tailwind v4, IndexedDB (`idb`), fflate,
  Vercel AI SDK v6 via gateway strings (AI features only).

## 1. Objective

Give anyone a fast, private, honest image workbench: every pixel operation happens in the user's
browser via canvas/OffscreenCanvas, files persist only in the user's own IndexedDB, and optional
AI assists (alt text, captions, tags) run only on explicit user action and are never stored
server-side. v1's fake features (cosmetic editor, dead cloud sync, imaginary AI) are replaced by
real, verifiable ones — or removed.

**Definition of done for v1-core:** every feature in §4 works end-to-end in the browser with zero
AI keys configured, `pnpm typecheck && pnpm lint && pnpm test && pnpm build` green, Playwright
smoke green locally, all §6 pages exist with real content.

## 2. Personas

1. **Devika — indie web developer.** Needs hero images resized/compressed to budget, favicons
   generated from a logo, and WebP conversion before committing assets. Values: speed, exact pixel
   control, batch zip output, no signup.
2. **Marco — content creator / social media manager.** Batch-crops one shoot to Instagram
   square/story/YouTube thumbnail sizes; wants AI captions and alt text when he chooses.
   Values: aspect presets, before/after check, batch export.
3. **Priya — privacy-conscious professional.** Strips EXIF (GPS, device) from photos before
   sharing; will not use tools that upload files. Values: verifiable local processing, clear
   privacy statements, clear-all-data control.
4. **Sam — hobbyist photographer.** Keeps a small local library organized with albums, tags, and
   favorites; extracts palettes from reference photos; hunts duplicates from repeated imports.
   Values: library search, dedupe, storage dashboard.
5. **Ana — marketer at a small business.** Non-technical; needs marketplace descriptions and
   social captions for product photos, quality/blur screening, sensible filenames.
   Values: guided flows, plain language, honest failure states.

## 3. Privacy constraints (binding, cross-cutting)

- ALL image processing is local (canvas/OffscreenCanvas/Web Workers). No image byte ever leaves
  the browser except a single explicit AI request the user triggers per action.
- No Firebase, no public gallery, no server file storage, no accounts. The v1 Firebase code,
  config, and dependencies are deleted entirely (see AUDIT.md §4).
- IndexedDB is the only image store; localStorage holds only tiny preferences.
- AI routes are stateless pass-throughs: zod-validated, rate-limited, never log or persist image
  data, and state this in PRIVACY.md.
- Analytics (GTM) load only after explicit consent, never receive image bytes, file names,
  or AI text — only counts, bucketed sizes, feature names, durations (STANDARDS §6).
- Every claim above is stated in PRIVACY.md and verifiable in code.

## 4. Features and acceptance criteria — V1 core (all local, no AI required)

### 4.1 Upload / ingest
- Drag-drop onto the workspace dropzone; multi-file batch in one gesture.
- File picker (multi-select) and clipboard paste (Cmd/Ctrl+V of image data or copied file).
- Accepts PNG, JPEG, WebP, GIF (first frame for editing), AVIF when the browser decodes it.
- Per-file validation: type whitelist + size cap (default 50 MB/file) with a clear inline error
  naming the file and the reason; other files in the batch continue.
- **AC:** dropping 10 mixed files yields 10 library entries with thumbnails in under 5 s on a mid
  laptop; pasting a screenshot creates an entry; a 51 MB file is rejected with a readable message
  while the rest import.

### 4.2 Crop, rotate, flip
- Interactive crop frame with drag handles; aspect presets: Free, 1:1, 4:3, 3:2, 16:9, 9:16,
  4:5, plus circular profile crop (exports square with transparent corners where format allows).
- Rotate 90° CW/CCW and arbitrary-free rotation is a non-goal (§5); flip horizontal/vertical.
- **AC:** cropping a 4000×3000 image to 16:9 produces exactly the previewed pixels; rotate+flip
  compose correctly; keyboard nudging (arrow keys) moves the crop frame; all ops undoable.

### 4.3 Resize
- By pixels (W/H with lock-aspect toggle), by percent, and by presets: social sizes (IG square
  1080×1080, IG story 1080×1920, X post 1600×900, YouTube thumb 1280×720, OG image 1200×630),
  hero (1920×1080), thumbnail (400×400), profile (512×512).
- High-quality downscale (stepped or `createImageBitmap` resize quality) — no blurry naive scale.
- **AC:** output dimensions match the request exactly; upscale shows an honest quality warning.

### 4.4 Compress
- Quality slider (format-appropriate range) with **live output size readout** (debounced re-encode)
  and delta vs original (e.g. "412 KB → 96 KB, −77%").
- **AC:** readout updates within 500 ms of slider release for a 12 MP JPEG; the downloaded file
  size matches the readout within 2%.

### 4.5 Convert
- PNG ⇄ JPEG ⇄ WebP always. AVIF **encode** only if `canvas.toBlob('image/avif')` actually
  produces an AVIF blob — feature-detected at runtime, option hidden/disabled with an explanatory
  tooltip otherwise. Never fake a format by renaming.
- JPEG background fill (configurable, default white) when flattening transparency.
- **AC:** converted files open in other software with correct MIME sniffing; AVIF option absent
  on browsers that cannot encode it.

### 4.6 EXIF removal
- Re-encode through canvas guarantees metadata (EXIF/GPS/XMP) is stripped; UI shows detected
  metadata summary before, and "no metadata" state after (verified by parsing, not assumed).
- **AC:** a photo with GPS EXIF exports with zero EXIF tags (verified in tests with a fixture).

### 4.7 Favicon generator
- From one source image: multi-size set — favicon.ico (16+32+48 multi-image), 16/32/48/180
  (apple-touch)/192/512 PNGs, plus a ready `site.webmanifest` snippet — zipped.
- **AC:** the .ico is a valid multi-image ICO (parsed in tests); the zip contains all sizes.

### 4.8 Before/after compare
- Draggable divider slider over the canvas comparing original vs current result; keyboard
  accessible (arrows move divider); also a hold-to-peek button. Works for every operation.
- **AC:** divider tracks pointer with no visible lag; fully operable by keyboard; announced to
  screen readers as a slider with % position.

### 4.9 Undo / redo
- Operation-history stack per image (crop/rotate/flip/resize/adjust order preserved);
  Cmd/Ctrl+Z / Shift+Cmd/Ctrl+Z; non-destructive — original bytes always retained in the library.
- **AC:** 10 operations undo/redo deterministically to identical outputs; history survives
  switching images within a session.

### 4.10 Batch export (zip)
- Select multiple processed images → download as a single zip built with `fflate` in a worker;
  progress indicator; smart filenames (slugified, deduplicated).
- **AC:** 25 images (~100 MB total) zip without freezing the UI; zip opens in macOS/Windows.

### 4.11 Color palette extraction
- Local k-means/median-cut quantization → 5–8 palette chips with hex values, copy-on-click
  (hex, and the full palette as CSS variables / JSON).
- **AC:** palette for a known fixture image is stable across runs; copy puts the exact hex on the
  clipboard; runs in a worker (no main-thread jank on 12 MP input).

### 4.12 Library (IndexedDB)
- Albums (create/rename/delete; an image can be in many), tags, favorites, text search over
  name+tags, sort by date/size/name.
- Duplicate detection via SHA-256 content hash computed on import; duplicates surfaced with a
  merge/skip choice, and a "find duplicates" view.
- Storage usage dashboard: total bytes, per-album breakdown, item count, and
  `navigator.storage.estimate()` quota context — real numbers only.
- Delete single items (with undo toast) and "Clear all data" in settings (typed confirmation).
- **AC:** re-importing the same file is flagged as a duplicate; library survives reload; clear-all
  leaves IndexedDB empty (verified); dashboard numbers match actual stored bytes.

## 5. AI features (separate tier — never required for core)

`POST /api/ai/<capability>` per STANDARDS §10: zod input → rate limit → quota → gateway model
string → typed response. Image sent ONLY on explicit user action, never stored, never logged.
Multimodal input uses AI SDK v6 file/image message parts — **the implementing stage must verify
the current v6 multimodal API against docs before coding** (STANDARDS §10 verified text-only
`generateText`; the image-part shape needs its own verification).

Capabilities: `alt-text`, `caption`, `tags` (categorization), `filename` (smart rename),
`quality` (quality/blur analysis), `marketplace` (listing description), `social` (social caption).

Acceptance criteria (all capabilities):
- Image is downscaled/re-encoded client-side (longest edge ≤ 1024 px) before sending — smaller
  payload and EXIF-free by construction.
- With no gateway credit/key: honest "AI unavailable" state + BYOK option per STANDARDS §10;
  deterministic local fallback where one exists (e.g. filename slugging from user text, blur
  detection via local Laplacian variance — labeled "local, non-AI"); NEVER invented output.
- Results are editable text, copy-to-clipboard, saved only into the user's local library metadata
  if the user applies them.
- Daily anonymous quota with visible usage indicator; `quota_reached` analytics event.

## 6. Page map (STANDARDS §4)

| Route | Content |
| --- | --- |
| `/` | Landing: what it does, live mini-demo or annotated screenshots, feature grid, privacy promise, footer sentence |
| `/tool` | The workspace: ingest → edit canvas → export (client component island) |
| `/library` | Product-appropriate extra: albums/tags/favorites/search/duplicates over IndexedDB |
| `/dashboard` | Real local data only: storage usage, counts, recent activity; honest empty state |
| `/history` | Processing history (operations log from IndexedDB), re-download past exports |
| `/settings` | Theme, default export format/quality, AI/BYOK config, consent, clear/export/import data |
| `/docs` | How each feature works, formats matrix (incl. AVIF detection), keyboard shortcuts, limits |
| `/use-cases/*` | ≥5: web-performance images, social-media kit, privacy EXIF cleaning, favicon pipeline, marketplace listings |
| `/guides/*` | ≥8 substantial originals (e.g. compress-for-web, choose PNG vs WebP vs AVIF, strip-EXIF-before-sharing, favicon-from-logo, batch-resize-social, extract-brand-palette, dedupe-photo-library, alt-text-that-works) |
| `/faq` | Honest Q&A incl. "Do my images get uploaded?" |
| `/changelog` | Real changes only |
| `/about` | Product story, local-first rationale |
| `/creator` | Kazi Musharraf page + JSON-LD Person |
| `/open-source` | License, repo, contributing |
| `/privacy` | The §3 constraints, verifiable |
| `/terms`, `/cookies`, `/contact` | Standard, honest |
| `not-found.tsx`, root `error.tsx` | Custom, on-brand |

Every public route: footer "Built and maintained by Kazi Musharraf. Open source for everyone."
plus GitHub + portfolio + repo links (STANDARDS §3). SEO per STANDARDS §5; analytics per §6;
AdSense prepared-but-disabled per §7.

## 7. Non-goals (v2 this phase)

- No accounts, login, or cloud sync of any kind; no Firebase, no server-side image storage.
- No public gallery or sharing infrastructure (share = user downloads/exports the file).
- No AI upscaling/generation/inpainting — no generative pixel features at all.
- No arbitrary-angle rotation, layers, brushes, text overlay, or full photo-editor ambitions.
- No video, no PDF, no RAW decoding.
- No mobile app; responsive web only.
- No paid tier; AdSense stays disabled (flag exists, off).

## 8. Success measures (honest)

- Core loop (import → edit → export) works offline after first load, with zero AI keys.
- Lighthouse (local): performance ≥ 85 on `/`, a11y ≥ 95 on `/` and `/tool`.
- All §4 acceptance criteria covered by Vitest unit tests or Playwright smoke, with real fixtures
  (including an EXIF-GPS fixture and an ICO parse check).
- Zero network requests containing image bytes during core-tool E2E run (asserted in Playwright).
