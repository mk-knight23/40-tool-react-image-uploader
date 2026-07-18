# AI_ARCHITECTURE.md — MK VisualVault

The AI layer is an **optional, separate tier**. The core image tool works end-to-end with
zero AI keys (STANDARDS §14, PRODUCT_SPEC §4). AI only augments — it never gates a core feature,
and no image byte leaves the browser except a single request the user explicitly triggers.

## 1. Contract (STANDARDS §10)

```
POST /api/ai/<capability>
  → zod-validate input (strict)
  → check AI is configured (env key / Vercel OIDC / caller BYOK)
  → per-IP token-bucket rate limit
  → per-IP daily quota
  → resolve gateway model string → streamText | generateObject
  → typed response (text stream, or { data: <object> })
```

- SDK: `ai` (Vercel AI SDK v6, pinned `^6.0.229`). **Gateway model strings only** — no
  `@ai-sdk/anthropic` direct wiring.
- Auth: `AI_GATEWAY_API_KEY` env, or Vercel OIDC injected on deploy, or a per-request BYOK key.
- Runtime: `nodejs`, `dynamic = "force-dynamic"` (in-memory limiters + streaming need the Node
  runtime and must never be cached).

Verified against AI SDK v6 docs (context7, 2026-07-17):
- Text: `import { generateText } from 'ai'; generateText({ model, prompt })`.
- Multimodal: user message with a file part —
  `{ role: 'user', content: [{ type: 'text', text }, { type: 'file', mediaType, data }] }`.
  We pass the real IANA media type (extracted from the data URL, always `image/jpeg` because the
  client downscales to JPEG) and the base64 data URL as `data`.

## 2. Capabilities

| id | mode | tier | output |
| --- | --- | --- | --- |
| `alt-text` | stream | fast | one-line accessible description |
| `caption` | stream | fast | natural caption (tone-aware) |
| `tags` | object | fast | `{ tags[], categories[] }` |
| `filename` | object | fast | `{ filename }` (kebab-case) |
| `quality` | object | quality | `{ rating, blur, exposure, issues[], summary }` |
| `marketplace` | stream | quality | listing description (product/category hints) |
| `social` | stream | fast | short caption + hashtags (platform + tone) |

- `stream` capabilities use `streamText().toTextStreamResponse()` for progressive UI.
- `object` capabilities use `generateObject({ schema })` for typed, validated JSON.
- Every system prompt carries an **honesty clause**: only describe what is visible; never invent
  brands, text, identities, measurements, prices, or facts (PRODUCT_SPEC §5, STANDARDS §15).

### Models (env-swappable, no code change)

- `AI_MODEL` — default `anthropic/claude-haiku-4.5` (fast tier).
- `AI_MODEL_QUALITY` — default `anthropic/claude-sonnet-4.5` (vision-heavy / long-form tier).
  Note: the live gateway id is `claude-sonnet-4.5` (dot), not the `4-5` spelling in some prose;
  we ship the id that actually resolves. Override via env if the catalog changes.

## 3. Privacy (PRODUCT_SPEC §3, STANDARDS §8/§10)

- **Explicit action only.** The image is captured from the canvas and sent only when the user
  presses **Run**. Nothing is sent on load, on edit, or in the background.
- **Downscaled + re-encoded client-side before sending.** `canvasToDownscaledJpegDataUrl`
  caps the longest edge at 1024 px and encodes JPEG q0.85. This shrinks the payload and strips
  EXIF by construction (a fresh canvas has no metadata).
- **Stateless pass-through.** Routes never persist or log image data. There is no server DB and no
  file storage (DATABASE.md rationale). Results are returned and discarded server-side.
- **Analytics never see content.** Only event names + `code`/`feature` labels are tracked
  (`ai_started`, `ai_completed`, `ai_failed`, `quota_reached`) — never image bytes, file names, or
  generated text (STANDARDS §6).

## 4. Degraded state + BYOK (STANDARDS §10)

- `GET /api/ai/status` → `{ configured: boolean }` — is the server able to reach the gateway on
  its own (env key / OIDC)? The client uses this to show an honest up-front state.
- When neither a server key nor a BYOK key is present, routes return a clean `ai_unavailable`
  (503) response. **No fake output is ever produced.**
- The UI shows an explicit "AI isn't configured" panel linking to Settings, and still exposes the
  **deterministic, non-AI fallback** where one exists: `filename` offers a slug derived from the
  file name + dimensions, clearly labeled "Without AI".
- **BYOK.** The user can save an AI Gateway key in Settings. It is stored only in the browser
  (its own IndexedDB store, `mk-visualvault-ai`), sent per-request as the `x-byok-key` header, and
  used server-side solely to construct that one request's gateway provider (`createGateway({ apiKey })`).
  It is never logged, never persisted server-side, and never returned. Removing it is one click.

## 5. Abuse / cost controls

- **Rate limit** (`rate-limit.ts`): in-memory per-IP token bucket — capacity 8, refill 8/min.
- **Server daily quota** (`quota.ts`): in-memory per-IP cap of 60/day.
- **Client soft quota** (`client.ts`): 40/day, shown as a usage indicator; fires `quota_reached`.
- **Output cap**: `maxOutputTokens = 700` so a single call can't run away on cost.
- **Payload cap**: input schema rejects data URLs over ~8 MB as a backstop.
- Documented limitation: the limiters are per server instance (reset on restart, not shared across
  serverless lambdas). They are an abuse speed-bump, not a distributed guarantee — v1 intentionally
  avoids shared infra (local-first). A shared store (e.g. Redis) would be needed for a hard global
  cap.

## 6. Cancellation + safe errors

- Every request is cancellable: the client holds an `AbortController` and passes `signal` through
  to `fetch`; the route forwards `request.signal` to the SDK. Aborts map to `cancelled` (499) and
  leave any partial stream in place with no error toast.
- Upstream/provider errors are mapped (`errors.ts`) to a small set of stable codes with
  user-facing messages. **Raw provider text is never forwarded** (it can leak keys, prompts, or
  internal URLs): 401/403 → `ai_unavailable`, 429 → `rate_limited`, everything else →
  `upstream_error`.

Error codes (shared client/server): `invalid_input` (400), `ai_unavailable` (503),
`rate_limited` (429), `quota_exceeded` (429), `cancelled` (499), `upstream_error` (502),
`not_found` (404).

## 7. Module map

| File | Responsibility |
| --- | --- |
| `src/app/api/ai/[capability]/route.ts` | POST entry; delegates to the handler |
| `src/app/api/ai/status/route.ts` | GET availability probe |
| `src/lib/ai/handler.ts` | The full pipeline (validate → gate → limit → quota → run) |
| `src/lib/ai/capabilities.ts` | Server capability registry (prompts, modes, schemas) |
| `src/lib/ai/schemas.ts` | Zod input + object-output schemas |
| `src/lib/ai/config.ts` | Server env, model ids, limits, `isAiConfigured` (server-only) |
| `src/lib/ai/gateway.ts` | `resolveModel` (bare string vs BYOK provider) |
| `src/lib/ai/rate-limit.ts` / `quota.ts` | In-memory per-IP limiters |
| `src/lib/ai/errors.ts` | Safe error mapping + JSON error responses |
| `src/lib/ai/net.ts` | Best-effort client IP for limiter keys |
| `src/lib/ai/catalog.ts` | Client-safe metadata + client limits (no server imports) |
| `src/lib/ai/client.ts` | Browser fetch client, stream reader, soft usage counter |
| `src/lib/ai/downscale.ts` | Canvas → downscaled JPEG data URL (privacy + cost) |
| `src/lib/ai/byok-store.ts` | Browser-only BYOK key storage (IndexedDB) |
| `src/lib/ai/fallback.ts` | Deterministic, non-AI filename suggestion |
| `src/components/tool/panels/ai-panel.tsx` | The AI UI island in the tool workspace |

Client/server boundary: `catalog.ts` has no server imports and is safe in the browser;
`config.ts` is server-only. `ai-panel.tsx` imports result **types** from `schemas.ts` with
`import type`, so `config.ts` is never pulled into the client bundle.

## 8. Status (honesty, STANDARDS §15)

- **Implemented + locally verified (build):** routes, pipeline, all seven capabilities, zod
  validation, rate limit, quota, cancel, safe errors, BYOK, deterministic fallback, honest
  degraded UI. `pnpm typecheck && pnpm lint && pnpm build` green; `/api/ai/status` returns
  `{ "configured": false }` locally; unknown capability → 404; missing key → `ai_unavailable`.
- **Not exercised live end-to-end:** a real successful generation requires gateway credit (env
  key on deploy via OIDC, or a user BYOK key). No key is available in this environment, so the
  success path is verified by code + the honest-degradation path, not by a live model round-trip.
