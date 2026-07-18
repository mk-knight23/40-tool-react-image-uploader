# DESIGN_SYSTEM.md — MK VisualVault

Design system for the v2 rebuild. Generated with the `ui-ux-pro-max` skill (pattern: minimal
single-column landing + micro-interactions style; gallery/photography palette family), then
adapted to this product's visual direction: **image-first, spacious, creative — layered canvases,
crop frames, palette chips, asset stacks, minimal chrome around the canvas, strong before/after
interaction.** The skill's default violet/indigo palette was rejected (forbidden purple-default
look, STANDARDS §13) in favor of the system below.

The implementing stage must apply §10 (Tailwind v4 `@theme` mapping) **verbatim**.

## 1. Design concept — "The Darkroom & The Studio"

The user's image is the only hero. All chrome is monochrome warm-stone ink; the interface earns
exactly one accent color: **safelight amber** — the one color a photographic darkroom allows.
Dark mode is the darkroom (near-black, borders instead of shadows); light mode is the studio
(warm paper white, soft daylight shadows). Saturation on screen comes from the user's photos and
their extracted palettes, not from us.

Anti-goals (hard): purple-blue gradients, glowing blobs, particle fields, emoji-as-icons, giant
empty heroes, generic AI-dashboard look, decorative glassmorphism.

## 2. Color tokens

All values are final. Contrast ratios were computed (WCAG relative luminance) and are listed in §9.

### 2.1 Light — "Studio"

| Token | Value | Use |
| --- | --- | --- |
| `canvas` | `#FAFAF9` | Page background (warm paper) |
| `surface` | `#FFFFFF` | Cards, panels, inputs |
| `surface-sunken` | `#F5F5F4` | Wells, code, the area behind the edit canvas |
| `ink` | `#1C1917` | Primary text, primary buttons |
| `ink-muted` | `#57534E` | Secondary text (7.3:1 on canvas) |
| `ink-faint` | `#79716B` | Placeholders, disabled text (4.6:1 on white) |
| `line` | `#E7E5E4` | Hairline borders, dividers |
| `line-strong` | `#D6D3D1` | Input borders, crop-frame rest state |
| `accent` | `#B45309` | Links, active states, focus ring, crop handles, divider (5.0:1 on white) |
| `accent-strong` | `#92400E` | Accent hover/pressed |
| `accent-wash` | `#FEF3C7` | Selected-row/selection wash (with `ink` text only) |
| `on-accent` | `#FFFFFF` | Text on accent fills |
| `success` | `#15803D` | Success text/icons (5.0:1 on white) |
| `danger` | `#B91C1C` | Destructive text/fills (6.2:1 on canvas) |
| `on-danger` | `#FFFFFF` | Text on danger fills |
| `scrim` | `rgb(28 25 23 / 0.55)` | Modal backdrop |

### 2.2 Dark — "Darkroom"

| Token | Value | Use |
| --- | --- | --- |
| `canvas` | `#0C0A09` | Page background (near-black, warm) |
| `surface` | `#1C1917` | Cards, panels, inputs |
| `surface-sunken` | `#141211` | Wells, area behind the edit canvas |
| `ink` | `#FAFAF9` | Primary text, primary buttons |
| `ink-muted` | `#A8A29E` | Secondary text (7.8:1 on canvas, 6.9:1 on surface) |
| `ink-faint` | `#78716C` | Placeholders, disabled text |
| `line` | `#292524` | Hairline borders, dividers |
| `line-strong` | `#44403C` | Input borders, crop-frame rest state |
| `accent` | `#FBBF24` | Links, active states, focus ring, crop handles, divider (11.8:1 on canvas) |
| `accent-strong` | `#F59E0B` | Accent hover/pressed |
| `accent-wash` | `rgb(251 191 36 / 0.12)` | Selection wash (with `ink` text only) |
| `on-accent` | `#1C1917` | Text on accent fills (10.5:1 on accent) |
| `success` | `#4ADE80` | Success text/icons |
| `danger` | `#F87171` | Destructive text/fills |
| `on-danger` | `#1C1917` | Text on danger fills (dark text — white fails on this red) |
| `scrim` | `rgb(0 0 0 / 0.65)` | Modal backdrop |

### 2.3 Fixed (both modes)

| Token | Value | Use |
| --- | --- | --- |
| `checker-a` / `checker-b` | `#D6D3D1` / `#FAFAF9` (light), `#292524` / `#0C0A09` (dark) | Alpha-transparency checkerboard behind images |
| Palette chips | user-image colors | The ONLY other saturated elements allowed on screen |

Rules: never introduce a second brand hue; success/danger appear only as feedback, never
decoration; `accent-wash` backgrounds always pair with `ink` text, never `accent` text.

## 3. Typography

**System font stacks only — no external font CDNs (CSP).** A build-time self-hosted variable font
via `next/font` is permitted later as an enhancement, but v2 ships with:

```
--font-sans: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto,
             "Helvetica Neue", Arial, "Noto Sans", sans-serif;
--font-mono: ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas,
             "Liberation Mono", "Courier New", monospace;
```

Distinctiveness comes from weight + tracking + the mono "film-edge" data voice, not font files.

| Role | Size / line-height | Weight | Tracking | Notes |
| --- | --- | --- | --- | --- |
| `display-xl` | 3.75rem / 1.05 | 700 | −0.025em | Landing hero only |
| `display` | 3rem / 1.1 | 700 | −0.02em | Section heroes |
| `h1` | 2.25rem / 1.15 | 700 | −0.02em | Page titles |
| `h2` | 1.5rem / 1.25 | 600 | −0.01em | Section titles |
| `h3` | 1.25rem / 1.3 | 600 | 0 | Card/panel titles |
| `body-lg` | 1.125rem / 1.6 | 400 | 0 | Guide/article prose |
| `body` | 1rem / 1.6 | 400 | 0 | Default UI text (min 16px) |
| `small` | 0.875rem / 1.5 | 400 | 0 | Secondary UI text |
| `label` | 0.8125rem / 1.2 | 500 | +0.01em | Form labels, buttons |
| `caption` | 0.75rem / 1.4 | 500 | +0.02em | Timestamps, hints — `ink-muted`+ only |
| `data` (mono) | 0.8125rem / 1.4 | 450 | 0 | Dimensions, bytes, hex, %, shortcuts — `font-variant-numeric: tabular-nums` REQUIRED |

Prose measure 65–75ch (`max-w-prose`); headings never all-caps except `caption`-size overline
labels; no gradient text anywhere.

## 4. Spacing, layout, radii, z-index

- **Grid:** 4px base. Steps used: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96.
- **Section rhythm:** 64px between page sections (96px on ≥1024px). Content max-width:
  `72rem` for marketing pages, full-bleed minus 24px gutters for `/tool` (canvas gets the space).
- **Workspace layout:** canvas center stage; a single slim toolbar (top) and a context panel
  (right, collapsible ≤1024px into a bottom sheet). Nothing else. Chrome ≤ 96px of vertical space.
- **Breakpoints:** 375 / 768 / 1024 / 1440. Mobile-first.
- **Radii:** `frame` 2px (images, canvas, thumbnails — sharp, photographic), `control` 8px
  (buttons, inputs, chips), `surface` 12px (cards, panels), `modal` 16px, `pill` 999px (tags).
- **Z-index scale:** base 0 · sticky header 10 · canvas toolbar 20 · dropdown/popover 40 ·
  modal/sheet 50 · toast 60. No other values permitted.

## 5. Elevation & glass rules

- **Light:** `shadow-1` `0 1px 2px rgb(28 25 23 / 0.06)` (cards at rest) · `shadow-2`
  `0 4px 12px rgb(28 25 23 / 0.08)` (raised: dropdowns, hover cards) · `shadow-3`
  `0 12px 32px rgb(28 25 23 / 0.14)` (modals).
- **Dark:** shadows are nearly invisible on near-black — elevation is expressed by
  surface steps (`canvas → surface-sunken → surface`) plus `line` borders. Modals additionally
  get `shadow-3` with black at 0.5 for edge definition.
- **Glass (strictly limited):** ONLY the floating canvas toolbar and the before/after divider
  handle may use `background: surface at 85% opacity + backdrop-blur(12px) + 1px line border`.
  Never on text-heavy panels, never as decoration, never without a solid fallback
  (`@supports not (backdrop-filter: blur(12px))` → solid `surface`). Text on glass must still
  meet 4.5:1 against the worst-case backdrop (enforced by the 85% floor).

## 6. Motion

Tokens: `--motion-fast: 120ms` (hover, press) · `--motion-base: 180ms` (reveal, fade, toast) ·
`--motion-slow: 240ms` (modal, sheet, layout). Easing: enter `cubic-bezier(0.2, 0, 0, 1)`
(ease-out), exit `cubic-bezier(0.4, 0, 1, 1)` at ~65% of enter duration.

Rules:
- Animate `transform`/`opacity` only. Never width/height/top/left. No CLS from motion.
- **Direct manipulation is 0ms:** crop-frame drag, before/after divider, sliders, and pan track
  the pointer with no easing — the canvas must feel physical.
- Press feedback: `scale(0.98)` on buttons/cards, ≤120ms, within 100ms of pointer-down.
- Stagger contact-sheet tiles 30ms apart, max 6 staggered, rest appear together.
- One meaningful animation per view maximum (e.g. the export success tick). No ambient motion.
- **`prefers-reduced-motion: reduce`:** all transitions/animations collapse to ≤ 0.01ms
  (opacity crossfades may keep ≤ 80ms); stagger disabled; the before/after divider and crop
  drag remain fully functional (they are input-tracking, not animation).

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

## 7. Component inventory (all interaction states required)

Every interactive component ships with: default · hover · active/pressed · focus-visible ·
disabled · loading (where async) · error (where applicable). Focus-visible is ALWAYS
`2px solid accent` ring with `2px offset` — never removed, never obscured (WCAG 2.4.11).

| Component | Spec & states |
| --- | --- |
| **Button / primary** | `ink` fill, `canvas`-colored text, radius `control`, h-44px, label 500. Hover: 90% opacity fill. Pressed: scale 0.98. Disabled: 45% opacity + `cursor-not-allowed`. Loading: inline spinner replaces icon, label stays, `aria-busy` |
| **Button / accent** | `accent` fill + `on-accent` text. ONE per screen max — reserved for the terminal action (Export / Download). Hover: `accent-strong` |
| **Button / secondary** | transparent, 1px `line-strong` border, `ink` text. Hover: `surface-sunken` fill |
| **Button / ghost & icon** | no border; hover `surface-sunken`. Icon-only: 44×44 hit area, `aria-label` required, lucide icons 20px stroke 1.75 only |
| **Button / danger** | `danger` fill + `on-danger` text; confirmation required before destructive act; spatially separated from other actions |
| **Dropzone** | 2px dashed `line-strong`, radius `surface`, generous 48px padding, mono hint text. Dragover: border `accent` + `accent-wash` fill + corner crop-ticks appear. Error: border `danger` + inline message below. Processing: indeterminate top progress bar |
| **Canvas stage** | `surface-sunken` well, alpha checkerboard under the image, image radius `frame`, 24–40px gutter, `shadow-1` under image (light only) |
| **Crop frame** | 1px `line-strong` rest → `accent` when active; 8 square handles 12px visual / 24px+ hit; rule-of-thirds grid at 20% ink while dragging; dimensions readout in mono chip. Keyboard: arrows move 1px, Shift+arrows 10px; numeric X/Y/W/H inputs mirror the frame (WCAG 2.5.7 non-drag alternative) |
| **Before/after slider** | vertical divider, 2px `accent`, glass handle 44×44 with ⇤⇥ icon; labels "Before"/"After" as mono chips top corners. Keyboard: `role="slider"`, arrows ±2%, Home/End; hold-Space peek. Tracks pointer 0ms |
| **Range slider (quality)** | 4px `line` track, `accent` filled portion, 20px thumb (44px hit); live mono readout ("82 % · 96 KB") beside it, `aria-valuetext` announces both |
| **Segmented control (format)** | pill group, radius `control`; active segment `ink` fill + `canvas` text; unavailable segment (AVIF unsupported) disabled with tooltip explaining feature detection |
| **Palette chip** | 32px swatch, radius `control`, 1px inner border `rgb(0 0 0/0.08)`; hex in mono below. Hover: lifts `shadow-2`. Click: copies hex, chip shows ✓ + "copied" toast, `aria-live` announce |
| **Tag pill** | `pill` radius, `surface-sunken` fill, `small` text; removable ✕ 24px hit; focus ring on the pill |
| **Asset card (contact sheet tile)** | image radius `frame`, 4:5 or natural ratio, filename in `caption` mono underneath (film-edge voice). Hover: image scales 1.02 inside fixed frame + overlay actions fade in (also reachable via visible ⋯ menu — no hover-only actions). Selected: 2px `accent` inset ring + check badge. Processing: skeleton shimmer. Broken: checkerboard + alert icon |
| **Asset stack (album cover)** | up to 3 layered thumbnails, offset 6px/−2° and 12px/+2°, top image flat; count badge mono. Hover: fan-out +2px offsets (reduced-motion: none) |
| **Toolbar (canvas)** | the ONLY glass surface; icon buttons with tooltips (labels on ≥1280px); overflow into ⋯ menu, never cramped |
| **Modal / sheet** | radius `modal`, `shadow-3`, scrim per mode; scale 0.97→1 + fade enter; focus-trapped, Esc + ✕ close, `aria-modal`; unsaved-changes confirm before dismiss. ≤768px becomes bottom sheet with drag handle + visible close |
| **Toast** | bottom-left, `surface` + `line` border + `shadow-2`, auto-dismiss 4s, hover pauses, `aria-live="polite"`, never steals focus; destructive-action toasts carry Undo |
| **Progress** | 4px bar, `accent` fill on `line` track; determinate whenever byte counts exist; mono % label |
| **Skeleton** | `surface-sunken` blocks, 1.2s shimmer (disabled under reduced-motion → static) for >300ms loads |
| **Empty state** | small line-art glyph (lucide, 32px), one sentence of plain copy, one primary action. Honest: "No images yet. Drop some in." — no fake stats |
| **Stat tile (dashboard)** | mono value + `caption` label, `surface` card radius `surface`; real local data only |
| **Input / select / switch / checkbox** | 44px height, visible label above (never placeholder-only), helper text below, error below in `danger` + icon (not color-only), `aria-describedby` wired; validate on blur; switch thumb animates ≤120ms |
| **Nav header** | sticky, `canvas` at 92% + blur 8px (allowed exception: it's chrome over content), 1px `line` bottom; active route: `accent` 2px underline + weight 600 (not color-only) |
| **Footer** | every public route; the exact STANDARDS §3 sentence + GitHub/portfolio/repo links |
| **Cookie banner** | bottom bar, `surface` + `line`; equal-weight Accept/Decline (decline default), link to `/cookies`; no dark patterns |
| **Table (history)** | row hover `surface-sunken`; sortable headers with `aria-sort`; mono for sizes/dates |

## 8. Product-specific visual metaphors

1. **Safelight accent** — amber is the darkroom's one permitted color; it marks everything
   interactive on the canvas (handles, divider, focus). Story told on `/about`.
2. **Contact sheet** — the library grid is a photographer's contact sheet: tight tiles, mono
   filename captions underneath, selection ticks.
3. **Crop ticks** — corner registration marks (L-shaped ticks) appear on dropzones and selected
   frames; the brand mark itself is a crop-tick square around "VV".
4. **Alpha checkerboard** — canonical image-editor transparency pattern behind every canvas and
   thumbnail with alpha; doubles as the broken-image and empty-canvas texture.
5. **Film-edge data voice** — all dimensions, sizes, hex codes, and shortcuts render in the mono
   stack like film rebate markings (e.g. `4000×3000 · 2.4 MB · #B45309`).
6. **Asset stacks** — albums are physical photo stacks (layered, slightly rotated), not folders.
7. **Palette chips** — extracted colors presented as paint chips with mono hex labels; the only
   saturated UI besides the photos themselves.

## 9. Accessibility constraints (WCAG 2.2 AA)

Verified contrast (computed, WCAG relative luminance):

| Pair | Ratio | Requirement |
| --- | --- | --- |
| Light `ink` #1C1917 on `canvas` #FAFAF9 | 15.9:1 | ≥4.5 ✓ |
| Light `ink-muted` #57534E on `canvas` | 7.3:1 | ≥4.5 ✓ |
| Light `accent` #B45309 on white | 5.0:1 | ≥4.5 ✓ (link text OK) |
| Light `on-accent` white on `accent` | 5.0:1 | ≥4.5 ✓ |
| Light `danger` #B91C1C on `canvas` | 6.2:1 | ≥4.5 ✓ |
| Light `success` #15803D on white | 5.0:1 | ≥4.5 ✓ |
| Dark `ink` #FAFAF9 on `canvas` #0C0A09 | 19.0:1 | ≥4.5 ✓ |
| Dark `ink-muted` #A8A29E on `surface` #1C1917 | 6.9:1 | ≥4.5 ✓ |
| Dark `accent` #FBBF24 on `canvas` | 11.8:1 | ≥4.5 ✓ |
| Dark `on-accent` #1C1917 on `accent` | 10.5:1 | ≥4.5 ✓ |
| Dark `danger` #F87171 on `canvas` | 7.1:1 | ≥4.5 ✓ |
| Focus ring vs adjacent bg (both modes) | ≥4.8 / ≥11.8 | ≥3 ✓ |

Hard rules:
- Focus-visible ring on every interactive element; never obscured by sticky chrome (2.4.11).
- **Dragging alternatives (2.5.7):** crop → arrow keys + numeric inputs; before/after divider →
  slider keyboard API; reorder → context menu. No drag-only functionality.
- Target size ≥44×44px for all controls (exceeds 2.5.8's 24px minimum).
- Color never sole indicator: errors carry icons+text, active nav carries weight+underline,
  selected tiles carry a check badge.
- Full keyboard map documented in `/docs` (consistent help, 3.2.6); tab order = visual order;
  skip-to-main link first.
- All meaningful images get alt text; canvas operations announce results via `aria-live` status
  region ("Cropped to 1600×900"); toasts are `aria-live="polite"`.
- `aria-busy` during processing; no focus stealing; Esc closes every overlay.
- Zoom to 200% loses nothing; no horizontal scroll at 375px; `text-wrap: balance` on headings.
- Both themes shipped and tested independently; theme follows `prefers-color-scheme` with a
  manual override persisted locally.

## 10. Tailwind v4 `@theme` mapping (implement VERBATIM in `src/app/globals.css`)

```css
@import "tailwindcss";

@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));

/* ---- Mode-scoped semantic values ---- */
:root {
  --vv-canvas: #FAFAF9;
  --vv-surface: #FFFFFF;
  --vv-surface-sunken: #F5F5F4;
  --vv-ink: #1C1917;
  --vv-ink-muted: #57534E;
  --vv-ink-faint: #79716B;
  --vv-line: #E7E5E4;
  --vv-line-strong: #D6D3D1;
  --vv-accent: #B45309;
  --vv-accent-strong: #92400E;
  --vv-accent-wash: #FEF3C7;
  --vv-on-accent: #FFFFFF;
  --vv-success: #15803D;
  --vv-danger: #B91C1C;
  --vv-on-danger: #FFFFFF;
  --vv-scrim: rgb(28 25 23 / 0.55);
  --vv-checker-a: #D6D3D1;
  --vv-checker-b: #FAFAF9;
  --vv-shadow-1: 0 1px 2px rgb(28 25 23 / 0.06);
  --vv-shadow-2: 0 4px 12px rgb(28 25 23 / 0.08);
  --vv-shadow-3: 0 12px 32px rgb(28 25 23 / 0.14);
  color-scheme: light;
}

[data-theme="dark"] {
  --vv-canvas: #0C0A09;
  --vv-surface: #1C1917;
  --vv-surface-sunken: #141211;
  --vv-ink: #FAFAF9;
  --vv-ink-muted: #A8A29E;
  --vv-ink-faint: #78716C;
  --vv-line: #292524;
  --vv-line-strong: #44403C;
  --vv-accent: #FBBF24;
  --vv-accent-strong: #F59E0B;
  --vv-accent-wash: rgb(251 191 36 / 0.12);
  --vv-on-accent: #1C1917;
  --vv-success: #4ADE80;
  --vv-danger: #F87171;
  --vv-on-danger: #1C1917;
  --vv-scrim: rgb(0 0 0 / 0.65);
  --vv-checker-a: #292524;
  --vv-checker-b: #0C0A09;
  --vv-shadow-1: 0 0 0 1px var(--vv-line);
  --vv-shadow-2: 0 4px 12px rgb(0 0 0 / 0.4);
  --vv-shadow-3: 0 12px 32px rgb(0 0 0 / 0.5);
  color-scheme: dark;
}

/* ---- Tailwind theme tokens ---- */
@theme inline {
  --color-canvas: var(--vv-canvas);
  --color-surface: var(--vv-surface);
  --color-surface-sunken: var(--vv-surface-sunken);
  --color-ink: var(--vv-ink);
  --color-ink-muted: var(--vv-ink-muted);
  --color-ink-faint: var(--vv-ink-faint);
  --color-line: var(--vv-line);
  --color-line-strong: var(--vv-line-strong);
  --color-accent: var(--vv-accent);
  --color-accent-strong: var(--vv-accent-strong);
  --color-accent-wash: var(--vv-accent-wash);
  --color-on-accent: var(--vv-on-accent);
  --color-success: var(--vv-success);
  --color-danger: var(--vv-danger);
  --color-on-danger: var(--vv-on-danger);
  --color-scrim: var(--vv-scrim);
  --color-checker-a: var(--vv-checker-a);
  --color-checker-b: var(--vv-checker-b);

  --shadow-1: var(--vv-shadow-1);
  --shadow-2: var(--vv-shadow-2);
  --shadow-3: var(--vv-shadow-3);
}

@theme {
  --font-sans: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto,
    "Helvetica Neue", Arial, "Noto Sans", sans-serif;
  --font-mono: ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas,
    "Liberation Mono", "Courier New", monospace;

  --radius-frame: 2px;
  --radius-control: 8px;
  --radius-surface: 12px;
  --radius-modal: 16px;

  --ease-enter: cubic-bezier(0.2, 0, 0, 1);
  --ease-exit: cubic-bezier(0.4, 0, 1, 1);
  --motion-fast: 120ms;
  --motion-base: 180ms;
  --motion-slow: 240ms;
}

/* ---- Base ---- */
@layer base {
  body {
    background-color: var(--vv-canvas);
    color: var(--vv-ink);
    font-family: var(--font-sans);
    -webkit-font-smoothing: antialiased;
  }

  *:focus-visible {
    outline: 2px solid var(--vv-accent);
    outline-offset: 2px;
  }
}

/* ---- Utilities ---- */
@layer utilities {
  .bg-checker {
    background-image:
      linear-gradient(45deg, var(--vv-checker-a) 25%, transparent 25%),
      linear-gradient(-45deg, var(--vv-checker-a) 25%, transparent 25%),
      linear-gradient(45deg, transparent 75%, var(--vv-checker-a) 75%),
      linear-gradient(-45deg, transparent 75%, var(--vv-checker-a) 75%);
    background-size: 16px 16px;
    background-position: 0 0, 0 8px, 8px -8px, -8px 0;
    background-color: var(--vv-checker-b);
  }

  .text-data {
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
  }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

Theme switching: `data-theme="light" | "dark"` on `<html>`, defaulting to `prefers-color-scheme`
via an inline no-flash script; user override persisted in localStorage (tiny pref — allowed).
Components consume ONLY these semantic tokens (`bg-canvas`, `text-ink-muted`, `border-line`,
`bg-accent`, `shadow-2`, `rounded-control`, …). Raw hex or Tailwind palette colors
(`bg-amber-500`, `text-stone-600`) in components are a review-blocking violation.
