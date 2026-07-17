# MONETIZATION_PLAN.md — MK VisualVault

Monetization is **prepared but disabled** (STANDARDS §7). No ad script loads and
no ad unit renders in this build. This document records the plan and the exact
placements so enabling ads later is a config change, not a redesign.

## Current state

- `NEXT_PUBLIC_ADSENSE_ENABLED` defaults to `false`. While false, the `AdSlot`
  component (`src/components/ads/ad-slot.tsx`) renders `null` and no external
  script is ever requested.
- There is no `public/ads.txt`, and none will be added until a real AdSense
  publisher ID exists (an `ads.txt` without a valid ID is meaningless and can
  look like a misconfiguration).
- No pricing, paywall, or paid tier. The tool is free and MIT-licensed
  (see `PRODUCT_SPEC.md` §7 non-goals).

## Why disabled now

The product has no traffic and no publisher account yet. Shipping live ads before
either exists would add a third-party script, a privacy surface, and layout risk
for zero revenue. The flag lets the decision be made later without touching page
code.

## Planned placements (when enabled)

Ads are confined to long-form content, never the tool workspace:

- The bottom of each `/guides/*` article (already wired: `ArticleShell` renders a
  single `<AdSlot />` after the prose).
- Optionally, a docs sidebar slot on `/docs`.

Explicitly **no** ads on: `/tool`, `/library`, `/dashboard`, `/history`,
`/settings`, `/`, or any policy page.

## No layout shift

`AdSlot` reserves a fixed height (default 280px) when enabled, so turning ads on
does not cause cumulative layout shift. The reserved box has a labelled
`aria-label` and does not trap focus.

## Enabling checklist (future, not this phase)

1. Obtain a real AdSense publisher ID.
2. Add the publisher script and unit code inside `AdSlot`, gated on the flag.
3. Set `NEXT_PUBLIC_ADSENSE_ENABLED=true` in the production environment.
4. Add `public/ads.txt` with the real publisher ID.
5. Extend the CSP in `next.config.ts` to allow the AdSense hosts.
6. Update `PRIVACY.md` and `/cookies` to disclose the ad cookies.
7. Verify no CLS and no ads on tool/data pages before shipping.

Until all of that is done, monetization stays off.
