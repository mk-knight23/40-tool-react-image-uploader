# Privacy — MK VisualVault

Plain-language summary of what the app does and does not do with your data. This
mirrors the `/privacy` page and is the source referenced by `/open-source` and
`/.well-known/security.txt`.

Last updated: 2026-07-17.

## The short version

Your images stay on your device. Every edit — crop, resize, compress, convert,
metadata removal, palette extraction, favicon generation — runs in your browser
on a `<canvas>`. Files are saved only in your own browser storage (IndexedDB).
There is no account, no upload of your library, and no server database for your
files (see `DATABASE.md`).

## What is stored, and where

| Data | Where | Notes |
| --- | --- | --- |
| Original images, thumbnails, albums, tags, favorites | Your browser (IndexedDB) | Never sent to a server |
| Saved exports | Your browser (IndexedDB) | Re-downloadable from `/history` |
| Activity log | Your browser (IndexedDB) | Local only; can be disabled in Settings; capped at 500 entries |
| Preferences (format, quality, consent) | Your browser (localStorage) | Small scalars only |
| Optional AI key (BYOK) | Your browser (IndexedDB) | Sent only as a per-request header; never logged or stored server-side |

You can export, import, or permanently clear all of it from **Settings**. Clearing
your browser storage removes everything; there is no server copy to delete.

## What leaves your browser

Only two things, and only when you choose:

1. **Optional AI assists.** If you trigger an AI action (alt text, caption, tags,
   filename, quality, marketplace, social), the app first **downscales** the
   image in your browser to at most 1024px on the long edge and encodes it as a
   JPEG, then sends that single image to our AI route, which forwards it to the
   Vercel AI Gateway to generate text. **The image is used only to produce that
   response. It is not stored, logged, or retained** on our side. If no AI
   credential is configured, the request is refused before any upload and the UI
   shows a non-AI fallback. AI is entirely opt-in, per action.
2. **Analytics — only after you accept.** See below.

Nothing else — not file names, not image bytes, not your library — is ever
transmitted.

## Analytics

Analytics are **off by default**. No tracking script loads until you accept on
the cookie banner, and even then only in production with a configured Google Tag
Manager container. If you decline (or never choose), nothing loads and no events
are sent. You can change your choice any time at `/cookies` or in Settings.

When enabled, we send only coarse product events — counts, bucketed sizes,
feature names, and durations. We **never** send image bytes, file names,
document/caption text, or any AI key. The full event list is in
`ANALYTICS_PLAN.md` and enforced in `src/lib/analytics.ts`.

## Advertising

No ads are served. The ad slot component renders nothing while the feature flag
is off (it is off), and no ad script loads. See `MONETIZATION_PLAN.md`.

## Cookies / local storage

The app itself sets no tracking cookies. It uses `localStorage` for small
preferences and IndexedDB for your image library — both local to your browser.
Google Tag Manager may set cookies **only** after you accept analytics.

## Children

The app is a general-purpose utility and is not directed at children. It collects
no personal information and requires no account.

## Contact

Questions about privacy: **kazi@reprime.com**. Security issues follow the
disclosure process in `SECURITY.md`.
