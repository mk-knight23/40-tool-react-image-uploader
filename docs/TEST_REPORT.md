# Test Report — MK VisualVault

Real command output from the testing stage of the v2 rebuild. Numbers here are
copied from actual runs on this machine (Node 26.5.0, pnpm 11.12.0), not
targets. Re-run any command below to reproduce.

Last run: 2026-07-18 · branch `rebuild/v2`.

## Commands

```bash
pnpm typecheck      # tsc --noEmit
pnpm lint           # eslint src
pnpm test           # vitest run
pnpm test:coverage  # vitest run --coverage
pnpm build          # next build (Turbopack)
pnpm e2e            # playwright test (starts next start on port 3104)
```

## Summary

| Gate | Command | Result |
| --- | --- | --- |
| Type check | `pnpm typecheck` | PASS — 0 errors |
| Lint | `pnpm lint` | PASS — 0 errors, 0 warnings |
| Unit tests | `pnpm test` | PASS — 28 files, 165 tests |
| Production build | `pnpm build` | PASS — 37 routes generated |
| E2E smoke | `pnpm e2e` | PASS — 4 tests (Chromium), 2 capture specs skipped |

## Unit tests (Vitest)

```
 Test Files  28 passed (28)
      Tests  165 passed (165)
```

Environment: default `node`; DOM-dependent suites (prefs, consent, storage,
analytics, Button) opt into `jsdom` via a `// @vitest-environment jsdom`
docblock. IndexedDB tests use `fake-indexeddb`. A small in-memory Web Storage
polyfill is installed in `vitest.setup.ts` because this jsdom build ships none.

What the suites cover, by area:

- **Generators** — `favicon.buildIco` (ICO header/dir/offsets), `zip.createZip`→`readZip` real round-trip (stored + deflate + name dedup), `fallback.deterministicFilename`, `palette.paletteAsCssVariables/paletteAsJson`, `zip.uniqueName` dedup.
- **Parsers** — `exif.detectMetadata` against hand-built byte buffers for every container: JPEG APP1 EXIF (inline + pointer ASCII values), JPEG XMP + IPTC segments, big-endian (MM) TIFF orientation, PNG `eXIf`/`iTXt`, WebP `EXIF`/`XMP `, and GPS + EXIF sub-IFD traversal (`exif.ts` at 100% statements, 89% branches); `net.clientIp` header parsing.
- **Analyzers** — `hash.sha256Hex` (verified against the known digest of `"abc"`), `exif.isMetadataClean`, `ingest.ingestFile` pre-decode validation (unsupported type, unknown type, oversize) proven to reject without touching the library.
- **Simulators** — `pipeline.pipelineDims` (rotate/crop/resize/flip sequencing), `history` undo/redo cursor + immutability.
- **Storage** — `storage.ts` end-to-end on fake-indexeddb: images, hash lookup, duplicate groups, albums (+ detach on delete), activity log (+ history-disabled skip), exports, usage, and `importManifest` hash-dedup.
- **Quota / rate limit** — `quota.consumeQuota` (per-key, limit, UTC day rollover), `rate-limit.takeToken` (burst, refill, per-key isolation).
- **Analytics no-op** — `analytics.track` proven inert unless production + GTM id + consent all hold; `bucketBytes` ranges (no exact sizes leak).
- **AI plumbing** — zod input/output schemas (strict, data-URL regex, enums), `errors` code→status mapping and provider-text redaction, `config.isAiConfigured`, `capabilities` prompt builders, `catalog`, `byok-store`.
- **Content** — guide + use-case registries (counts, unique slugs, lookups, related).
- **UI** — `Button` (label, disabled/loading, click gating) via @testing-library/react.

## Coverage (Vitest v8)

```
File              | % Stmts | % Branch | % Funcs | % Lines
------------------|---------|----------|---------|--------
All files         |   62.66 |    86.98 |   74.79 |   62.66
 lib              |   84.27 |    86.50 |   88.88 |   84.27
 lib/content      |     100 |      100 |     100 |     100
 lib/ai           |   59.21 |    79.41 |   79.31 |   59.21
 lib/imaging      |   46.94 |    90.65 |   53.48 |   46.94
 components/ui    |   30.08 |      100 |     100 |   30.08
```

Fully covered (100% statements): `format`, `seo`, `site`, `analytics`, `catalog`,
`config`, `fallback`, `net`, `quota`, `rate-limit`, `schemas`, `hash`, `history`,
`guides`, `use-cases`, `button`, `exif`; `errors` at 94.7.

### Why overall lines sit at 63%

The coverage `include` is deliberately broad (all of `src/lib` + `src/components/ui`).
Several modules are **browser-runtime-only** and cannot execute under Node/jsdom
because they need a real `<canvas>` (2D context, `toBlob`, `createImageBitmap`)
or a live `fetch`/route runtime:

- `imaging/encode.ts`, `imaging/pipeline.ts` (render), `imaging/palette.ts` (sampling), `imaging/favicon.ts` (`generateFaviconSet`), `imaging/ingest.ts` (the decode/thumbnail path — its pre-decode validation *is* unit-tested), `ai/downscale.ts` — canvas.
- `ai/client.ts`, `ai/gateway.ts`, `ai/handler.ts`, `components/ui/toast.tsx` — browser/route runtime.

These are exercised by the **Playwright smoke** against real Chromium (the
deterministic canvas pipeline runs end-to-end there: decode → render → status
readout → undo). The pure-logic surface that unit tests *can* protect is well
covered: `src/lib` is 84% lines, `src/lib/content` 100%, `exif.ts` 100%, and
branch coverage is 87% overall. This is reported honestly rather than inflated by
narrowing the include set.

**On the org's 80% aspiration.** The global engineering rules state an 80%
line-coverage target. The governing contract for this product (STANDARDS.md)
does *not* mandate a percentage — it requires vitest green plus an honest
TEST_REPORT (STANDARDS §12, §15). Overall statement/line coverage is 62.66%
(1170/1867); the shortfall is entirely the canvas/route-runtime modules listed
above, which cannot execute under Node/jsdom without the native `canvas`
package that STANDARDS §1's pinned stack deliberately excludes. Adding that
dependency purely to lift the number would violate the pinned stack, so the gap
is left in place and covered instead by the Playwright smoke against real
Chromium. Flagged here rather than papered over.

## E2E smoke (Playwright · Chromium · port 3104)

```
Running 4 tests using 1 worker
  ✓  landing page › renders the hero and primary navigation
  ✓  tool — deterministic primary flow › uploads an image, edits it, and reflects the change with keyboard undo
  ✓  mobile viewport › home and tool render without horizontal overflow on a phone
  ✓  keyboard accessibility › Tab moves focus onto an interactive element from the top of the page
  4 passed
```

The primary-flow test uploads a real PNG (generated in Node, no checked-in
binary), then asserts the deterministic pipeline: the status readout shows
`80×40 · original`, a "Rotate right" click swaps it to `40×80 · 1 edit`, and a
keyboard `Ctrl/Cmd+Z` restores `80×40 · original`. The mobile test checks no
horizontal overflow (≤2px) and zero console errors on `/` and `/tool`.

Screenshots in `public/screenshots/` are produced by `tests/e2e/capture.spec.ts`
(run with `CAPTURE=1`), so they are genuine captures of the running build.

## Production build

`pnpm build` (Next 16, Turbopack) generates 37 routes including all static
pages, guides, use-cases, `opengraph-image`, `sitemap.xml`, `robots.txt`, and
the two dynamic AI routes (`/api/ai/[capability]`, `/api/ai/status`).

## CI workflows

`.github/workflows/` contains exactly one workflow, `ci.yml`, per STANDARDS §12
(pnpm install → typecheck → lint → vitest → build, plus a gitleaks secret scan,
a non-blocking `pnpm audit --prod`, and a Playwright smoke job). It triggers on
push to `main`/`rebuild/v2` and PRs to `main`.

Five legacy v1 workflows that had survived from the pre-rebuild repo were removed
in this stage (commit `ci: remove five legacy v1 workflows, keep only ci.yml`):

- `autonomous-evolution.yml` and `continuous-evolution.yml` — self-modifying
  "Evolution Bot" jobs on 2h / 6h crons that ran `git commit` + `git push` back
  to the branch. Inert on the never-pushed `rebuild/v2` branch, but they would
  have started committing to the production repo the moment `rebuild/v2` merged
  to `main`.
- `deploy.yml` — GitHub Pages deploy via `npm ci` + `peaceiris/actions-gh-pages`
  with `publish_dir ./dist`. Wrong tooling and target for this pnpm Next.js app
  (no `package-lock.json`, no `./dist`); it would fail rather than deploy, and it
  conflicts with the intended Vercel target.
- `production-deployment.yml` — a second push-to-`main` CI/CD pipeline
  overlapping `ci.yml`.
- `evolution.yml` — a "Repository Evolution" stub (`echo "Building..."`).

Keeping only `ci.yml` removes the autonomous-push risk and the conflicting
deploy pipeline ahead of any future merge to `main`.

## Known gaps / not covered here

- AI success path against a live gateway is not exercised (no gateway key in this environment, by design — STANDARDS §0). The routes' validation, error mapping, quota, and rate limiting are unit-tested; the upstream call is not.
- Visual-regression assertions on screenshots are not part of the suite (screenshots are for docs, not diffed).
- Deployment/production verification is orchestrator-owned (STANDARDS §14).
