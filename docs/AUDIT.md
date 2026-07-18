# AUDIT.md — MK VisualVault (40-tool-react-image-uploader)

Audit of the v1 codebase, performed by Agent A on 2026-07-17 (evidence-based, spot-checked by Agent B).
This document is the readable record of those findings, the tool-availability note, and the binding
stack ADR for the v2 rebuild.

## 1. What v1 actually is

A client-side React SPA image gallery/uploader with a Firebase Storage backend. Branding is
inconsistent across three identities:

- `index.html` title: "VISUAL_VAULT | Creative Archive 2026"
- In-app header: "PixelPlayground — Experimental Image Lab" (`src/App.tsx:404-408`)
- `package.json` name: `17-react-image-uploader`; repo/deploy: `40-tool-react-image-uploader`

Core loop: upload an image to Firebase Storage, browse a gallery with categories/albums/search,
edit metadata, share a URL. The meta tags advertise "AI-enhanced upscaling, neural color grading,
generative creative expansion" and an "MK_AI_ENGINE" (`index.html:13-14,24`) — there is **zero AI
code** in the repository.

**Stack:** React 19.2, Vite 6.4, TypeScript 5.9 strict, Tailwind CSS v4 (Vite plugin), ~1,605 lines
in `src/`. `App.tsx` is a 992-line god file containing the entire app.

## 2. What works (v1)

- Firebase Storage upload with 10 MB limit + MIME whitelist (`src/firebase/storage.ts:13-55`)
- Drag-and-drop + file-picker upload with preview and toast feedback
- Gallery grid with category pills, album dropdown, text search over title+tags
- Like/favorite toggle and album creation (both in-memory only — lost on refresh)
- Metadata editing modal, share modal (copy URL), upload history view
- React ErrorBoundary with styled fallback
- SEO/OG/Twitter/JSON-LD scaffold in `index.html` (all URLs point at the wrong project)
- Build passes: `tsc && vite build` with zero type errors; ~470 kB JS bundle (bloated by
  firebase + framer-motion)

## 3. What is broken (v1)

- **Cloud sync is dead in production.** The deployed bundle initializes Firebase against project
  `mkclock` (an unrelated clock app); that bucket returns HTTP 404. Every page load throws
  "Failed to sync with cloud storage"; every upload fails. The headline feature does not work.
- **Fake persistence.** `localStorage` is written on every change but never read back — uploads
  vanish on refresh (`App.tsx:234-236`).
- **The image "editor" edits no pixels.** Crop UI, rotation buttons, and brightness/contrast/
  saturation sliders never touch a canvas; `applyImageEdit` only merges metadata. Format/quality
  settings only stamp labels — no conversion, compression, or resizing code exists anywhere.
- "Connect Google Drive"/"Connect Dropbox" buttons have no onClick handlers (pure mock UI).
- No AI anywhere despite the marketing meta tags.
- File-size display bug: `parseInt('2.4 MB') * 1024 * 1024` produces garbage sizes (`App.tsx:608`).
- Upload progress callback is an empty no-op — progress bar never shows.
- **CI is theatrical:** `ci.yml` runs `npm test` with no test script (fails every run);
  `continuous-evolution.yml`'s "security-scan" is literally `echo "Security scan completed"`;
  `evolution.yml`'s build is `echo "Building..."`.
- README claims "No hardcoded credentials" (false) and self-awards "Score 100/100".
- All OG/Twitter/canonical URLs point at `mk-knight23.github.io/17-react-image-uploader/`
  (wrong project); referenced og:image and `/logo192.png` do not exist.
- 7 of 14 runtime deps are never imported (clsx, date-fns, fabric, fuse.js, react-colorful,
  react-dropzone, tailwind-merge); dead CRA-era files (`src/main.jsx`,
  `src/components/ImageUpload.jsx`, `public/index.html`, `public/css/premium-design.css`).

## 4. Security findings (CRITICAL — drives v2 scope)

1. **Hardcoded Firebase credentials for an unrelated project.** `src/firebase/index.ts:5-11`
   contains the full Firebase web config (apiKey, authDomain, databaseURL, projectId `mkclock`,
   storageBucket, messagingSenderId, appId) as inline fallbacks — committed to git and shipped
   verbatim in the live Vercel bundle. Firebase web API keys are not classic secrets, but this is
   cross-project credential reuse, and the repo's own README denies it exists.
   **v2 action: every trace of Firebase code, config, and deps is deleted.** The credential
   exposure itself is reported to the owner separately; we do not rotate anything from this squad
   (git history retains the key even after removal — rotation/restriction must happen in the
   mkclock Google Cloud console, owner-side).
2. **Anonymous public write + hard-delete by design.** No Firebase Auth, no App Check, no
   storage.rules in the repo. Any visitor could upload to and hard-delete from the shared bucket
   if it existed. v2 removes the entire cloud surface (local-first mandate).
3. Unsanitized user filenames go into storage paths (SDK constrains traversal; no sanitization
   attempted).
4. Security headers exist only in `firebase.json` (unused hosting); the actual Vercel deployment
   sets none.
5. Workflows claim gitleaks/trufflehog scans while the hardcoded key sits in the repo — the
   scanning claims are ineffective.

No `Math.random()`-for-secrets, `dangerouslySetInnerHTML`, `innerHTML`, or `eval` usage found.

## 5. Tests, analytics, docs

- **Tests: none.** Zero test files, no framework, no test script. CI test job fails every run.
- **Analytics: none.** No GA4/GTM/other snippet anywhere.
- **Docs:** ~35 files in `docs/`, mostly AI-generated marketing noise (LinkedIn posts, podcast
  scripts, "evolution" logs). README and docs systematically overstate completion; no existing
  claim can be trusted without verification.

## 6. Worth preserving (copied to `_legacy_reference/`, gitignored)

| File | Why |
| --- | --- |
| `src/firebase/storage.ts` | Clean typed upload/list/delete service with size+MIME validation — interface template for the v2 IndexedDB storage module (the Firebase SDK usage itself is NOT ported) |
| `src/index.css` | Tailwind v4 token/component-class structure, reduced-motion + `:focus-visible` patterns (the purple/glow visual style itself is forbidden in v2) |
| `src/components/common/ErrorBoundary.tsx` | Solid production error boundary pattern |
| `src/App.tsx` | UX reference: gallery grid w/ hover overlay, category pills, stats cards, editor/share modal layouts; `GalleryImage`/`Album`/`EditState` interfaces and filter/search logic |
| `index.html` | SEO/OG/Twitter/JSON-LD scaffold structure (all URLs/product names corrected in v2) |
| `vite.config.ts`, `tsconfig.json`, `eslint.config.js` | v1 toolchain reference (superseded by Next.js) |
| `deploy-configs/` (vercel/netlify/firebase/deploy.sh) | Multi-target deploy reference |
| `workflows/` (deploy.yml, production-deployment.yml) | The two non-theatrical GitHub workflows |
| The 6 curated Unsplash seed images (in App.tsx) | Demo/empty-state content candidates |

## 7. Key risks carried into v2

- Git history retains the mkclock Firebase key — removal in v2 does not un-expose it
  (owner-side rotation is tracked separately).
- No test safety net exists for the rewrite; every v1 claim must be re-verified.
- Bundle weight: v1 already shipped 470 kB; v2 adds canvas codecs — code-splitting required.
- localStorage cannot hold image blobs at scale — IndexedDB from day one.
- Branding confusion (VISUAL_VAULT vs PixelPlayground vs 17- vs 40-) will leak into SEO until
  unified as MK VisualVault.

## 8. Tool availability (STANDARDS §0)

- Available and used: Superpowers, UI UX Pro Max (`ui-ux-pro-max` skill — used to generate the
  v2 design system, then adapted to the product's visual direction), gstack.
- **Unavailable: Graphify, Humanizer, RALPH** (not installed). Fallbacks per STANDARDS §0:
  direct repository inspection instead of graph tooling; manual copy humanization + independent
  review per STANDARDS §9 instead of Humanizer; iterative verify loops instead of RALPH.

## 9. ADR-001 — Rebuild on Next.js App Router (binding, orchestrator decision)

**Status:** Accepted (orchestrator-level, applies to all five MK AI Tools products).

**Decision:** MK VisualVault v2 is rebuilt on Next.js (latest stable) App Router, `src/` dir,
TypeScript strict, Tailwind v4, per STANDARDS §1 — replacing the Vite + React SPA.

**Context and rationale:** The product spec requires (a) server-rendered public content hubs —
guides, use-cases, docs, FAQ and the other STANDARDS §4 pages — with per-page metadata, sitemap,
and JSON-LD that must be crawlable without JS; (b) serverless AI routes (`/api/ai/*`) with zod
validation and rate limiting; and (c) SEO parity across the five-product suite. A client-only SPA
cannot satisfy the server-rendered content-hub and SEO requirements, and a uniform stack keeps the
suite maintainable by one person.

**The audit's dissenting recommendation, recorded honestly:** Agent A's audit recommended
**keeping** Vite 6 + React 19 + Tailwind v4 and restructuring within it. Its reasoning: none of the
classic migration triggers hold for the tool itself — AI needs only a thin serverless proxy (Vercel
supports an `api/` directory beside any SPA); a local-first image workspace is an app, not a content
site; routing needs are minimal; Vitest is native to Vite; and the genuinely needed work is
product-level (real pixel processing, IndexedDB persistence, decomposing the god file, deleting dead
deps, unifying branding), so a framework migration "would burn the timeline reproducing existing UI
while fixing none of these." This is a fair engineering argument **for the tool in isolation**. The
orchestrator decision weighs the whole product (content hub + SEO + suite consistency), which the
audit's frame excluded. The dissent stands on record; the ADR governs.

**Consequences:** The editor workspace runs fully client-side inside Next.js (client components,
canvas/OffscreenCanvas, IndexedDB); public pages are server-rendered; AI routes are Next.js route
handlers; all image processing remains in the browser — the framework change does not move any
pixel data to the server.
