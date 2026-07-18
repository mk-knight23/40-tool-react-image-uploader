# ANALYTICS_PLAN.md — MK VisualVault

How analytics work, and the guarantees that keep them privacy-safe (STANDARDS §6).

## Principles

- Off by default. Nothing loads and nothing is sent until the user opts in.
- Consent-gated, production-gated, and ID-gated — all three must hold.
- Only counts, bucketed sizes, feature names, and durations are ever sent. Never
  images, file names, keys, or any user text.

## The three gates

`track()` in `src/lib/analytics.ts` is a typed no-op unless **all** of these hold:

1. `NODE_ENV === "production"` (no events in dev).
2. `NEXT_PUBLIC_GTM_ID` is set (no container, nothing to send to).
3. The user accepted analytics (`getPrefs().analyticsConsent`).

The GTM script itself is injected only under the same conditions, by `loadGtm()`
in `src/lib/consent.ts`, which also refuses to inject twice.

## Consent flow

- `ConsentBanner` (`src/components/analytics/consent-banner.tsx`) shows once, until
  a choice is made. Accept and Decline carry equal weight; decline is the default.
- The choice is stored in `localStorage` via `prefs.ts`
  (`analyticsConsent`, `consentDecided`).
- It is changeable anytime at `/cookies` (`CookiesClient`) and `/settings`.
- Declining stops all future events immediately; an already-injected script fully
  unloads on the next page load.

## Event taxonomy

The shared union (`AnalyticsEvent`) is the only allowed set:

```
tool_opened · tool_started · tool_completed · tool_failed · file_selected ·
file_processed · ai_started · ai_completed · ai_failed · result_exported ·
result_copied · result_shared · history_opened · settings_changed ·
feedback_submitted · guide_opened · quota_reached
```

## Where events fire (implemented)

| Event | Location |
| --- | --- |
| `tool_opened` | `src/components/tool/workspace.tsx` (on mount) |
| `file_processed` | `workspace.tsx` (with `type`, bucketed `size`) |
| `result_exported` | `workspace.tsx` (single + batch, bucketed `size`) |
| `ai_started` / `ai_completed` / `ai_failed` | `src/components/tool/panels/ai-panel.tsx` |
| `result_copied` | `ai-panel.tsx` |
| `quota_reached` | `ai-panel.tsx` |
| `settings_changed` | `src/app/settings/settings-client.tsx` |
| `guide_opened` | `ArticleShell` via `ViewTracker` (with `guide` slug) |
| `history_opened` | `/history` via `ViewTracker` |

## Parameter safety

- `bucketBytes()` converts any byte size to one of `<100KB`, `100KB-1MB`,
  `1-10MB`, `>10MB` before it can be sent. Exact sizes never leave the browser.
- Params are typed as `Record<string, string | number | boolean>` and call sites
  pass only feature names, counts, buckets, and error codes.

## Not done here

- No GA4/GTM container is configured in this build (`NEXT_PUBLIC_GTM_ID` unset),
  so analytics are fully inert. Wiring a real container and verifying events in a
  production deploy is orchestrator-owned.
