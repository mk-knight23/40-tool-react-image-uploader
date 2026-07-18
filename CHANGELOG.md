# Changelog

All notable changes to MK VisualVault are documented here. This project follows
[Keep a Changelog](https://keepachangelog.com/) conventions and
[Semantic Versioning](https://semver.org/). Real changes only — planned work
lives in the repository issues, not here.

## [2.1.0] — 2026-07-18

### Focused Product Transformation
- **Homepage Integration**: Embedded the client-side `Workspace` directly on the homepage.
- **Auto-generated Demo Image**: Dynamically generated a sample canvas gradient image on mount if no previous image entries exist, eliminating the empty state and offering an immediate playground.
- **Basic Mode Layout**: Simplified default view displaying only format dropdowns, compression sliders, and download button.
- **Collapsible Settings drawer**: Grouped resizing grids, rotation/crop ratios, metadata strips, paletting, favicons, and AI prompts under Settings.
- **Split navigation menu**: Separated header nav links into primary and secondary segments with a divider and included a link to the GitHub repository.

## [2.0.0] — 2026-07-17

A full rebuild. Version 1 was a Vite and Firebase app with cosmetic controls and
dead cloud features. Version 2 is a local-first Next.js app where every tool
actually does the work in the browser, and files never leave the device.

### Added

- Crop, rotate, and flip with aspect presets, circular profile crop, and keyboard control.
- Resize by pixels, percent, or preset with high-quality (stepped) downscaling.
- Compress with a live output-size readout and the exact byte delta against the original.
- Convert between PNG, JPEG, and WebP, with runtime feature-detected AVIF export.
- Metadata detection and guaranteed EXIF/GPS/XMP/IPTC removal via canvas re-encoding.
- Favicon generator producing a multi-image `.ico`, PNGs (16–512 px), and a manifest snippet, zipped.
- Local color palette extraction and a keyboard-accessible before/after comparison.
- Local library: albums, tags, favorites, search, content-hash duplicate detection, and a storage dashboard, all in IndexedDB.
- Batch export to a single zip built with a web worker.
- Optional AI assists (alt text, caption, tags, filename, quality, marketplace, social) that run only on explicit action, downscale the image first, and store nothing.
- Content set: guides, use-cases, docs, FAQ, and full policy pages.
- SEO baseline: per-page metadata and canonicals, sitemap, robots, JSON-LD, `llms.txt`, `humans.txt`, and `security.txt`.
- Consent-gated analytics: off by default, GTM loads only after opt-in in production with a configured ID.
- Test suite: 165 Vitest unit tests (imaging parsers/generators, storage via fake-indexeddb, AI plumbing, analytics no-op, content, UI) and a Playwright smoke of the deterministic primary flow, including a mobile viewport and a keyboard pass.
- CI workflow (`.github/workflows/ci.yml`): typecheck, lint, Vitest, and build, plus a gitleaks secret scan, a non-blocking dependency audit, and the Playwright smoke.
- Full documentation set: architecture, database, privacy, security, deployment, SEO/analytics/monetization plans, and a real test report.

### Changed

- Rebuilt on Next.js (App Router, TypeScript strict) with a new "Darkroom & Studio" design system.
- Adopted a local-first architecture: no backend for user files, IndexedDB as the only image store.

### Removed

- Firebase, cloud sync, and the public gallery — there is no backend for user files.
- Cosmetic sliders and non-functional AI placeholders from version 1.

[2.0.0]: https://github.com/mk-knight23/40-tool-react-image-uploader
