/**
 * Server-side AI configuration (STANDARDS §10). This module reads private
 * (non-`NEXT_PUBLIC_`) env vars and must never be imported by client code — use
 * `catalog.ts` for values the browser needs.
 *
 * Model ids are gateway model strings so they can be swapped with an env var
 * without a code change. Defaults are the current AI Gateway catalog ids
 * (verified against @ai-sdk/gateway 3.0.x, 2026-07-17). Note: STANDARDS §10 /
 * the task brief wrote the quality default as `anthropic/claude-sonnet-4-5`,
 * but the live gateway id is `anthropic/claude-sonnet-4.5` (dot, not hyphen) —
 * we ship the verified id so the default actually resolves. Override with
 * AI_MODEL_QUALITY if the catalog changes.
 */

/** Fast, cheap model — used for most capabilities. */
export const AI_MODEL = process.env.AI_MODEL || "anthropic/claude-haiku-4.5";

/** Higher-quality model — used for vision-heavy / long-form capabilities. */
export const AI_MODEL_QUALITY =
  process.env.AI_MODEL_QUALITY || "anthropic/claude-sonnet-4.5";

/**
 * Max length of the base64 image data URL a route will accept. The client
 * downscales to a small JPEG first (see `catalog.ts` MAX_SEND_EDGE), so this is
 * a generous backstop, not the expected size. Rejecting oversized payloads
 * bounds memory and upstream cost.
 */
export const MAX_IMAGE_DATA_URL_BYTES = 8 * 1024 * 1024; // ~8 MB

/**
 * Per-IP token bucket (in-memory, best-effort). Documented limitation: state is
 * per server instance and is lost on restart / not shared across serverless
 * lambdas, so it throttles abuse but is not a hard global guarantee.
 */
export const RATE_LIMIT = {
  /** Max burst. */
  capacity: 8,
  /** Sustained refill. */
  refillPerMinute: 8,
} as const;

/**
 * Per-IP daily cap (in-memory, best-effort — same instance caveat as above).
 * The browser also self-limits (see catalog.ts CLIENT_DAILY_QUOTA); this is the
 * server backstop.
 */
export const SERVER_DAILY_QUOTA = 60;

/** Upper bound on generated output so a single call can't run away on cost. */
export const MAX_OUTPUT_TOKENS = 700;

/**
 * Best-effort check that the gateway can actually authenticate. True when a
 * gateway key is configured, when Vercel OIDC is present (injected on deploy),
 * or when the caller supplied their own key (BYOK). When false the routes return
 * a clean `ai_unavailable` response instead of attempting an upstream call.
 */
export function isAiConfigured(byokKey?: string | null): boolean {
  if (byokKey) return true;
  return Boolean(process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN);
}
