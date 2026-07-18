# Security — MK VisualVault

## Reporting a vulnerability

Please report security issues privately. Do **not** open a public issue for a
vulnerability.

- **Preferred:** open a private advisory at
  <https://github.com/mk-knight23/40-tool-react-image-uploader/security/advisories/new>
- **Email:** kazi@reprime.com

Include steps to reproduce, affected routes/versions, and impact. You will get an
acknowledgement, and fixes for confirmed issues are prioritized. This policy is
also published at `/.well-known/security.txt` (RFC 9116).

Supported: the `main` line of the v2 rebuild. There is no bug-bounty program.

## Security model at a glance

MK VisualVault is local-first: user images never leave the browser except for
optional, user-triggered AI text generation. That removes most server-side data
risk by design (see `PRIVACY.md`, `DATABASE.md`). The remaining surface is the
web app itself and the optional AI routes.

### HTTP headers (`next.config.ts`)

- **Content-Security-Policy** — `default-src 'self'`. Scripts limited to self +
  Google Tag Manager; `'unsafe-eval'` only outside production (dev tooling);
  `'unsafe-inline'` is a documented exception for the no-flash theme script and
  Next bootstrap (no nonce plumbing in v2). `img-src` allows `blob:`/`data:` for
  local previews; `worker-src blob:` for fflate's zip workers; `connect-src`
  self + GTM/GA only; `object-src 'none'`; `frame-ancestors 'none'`;
  `base-uri 'self'`; `form-action 'self'`.
- **Strict-Transport-Security** — `max-age=63072000; includeSubDomains`.
- **X-Content-Type-Options** — `nosniff`.
- **Referrer-Policy** — `strict-origin-when-cross-origin`.
- **Permissions-Policy** — `camera=(), microphone=(), geolocation=()`.
- **X-Frame-Options** — `DENY`.

### AI routes (`/api/ai/*`)

- **Input validation** — every request is zod-validated with `.strict()` schemas;
  the image field must match a base64 data-URL regex and is size-bounded
  (`MAX_IMAGE_DATA_URL_BYTES`). Unknown fields are rejected.
- **Rate limiting** — in-memory per-IP token bucket (`rate-limit.ts`). Documented
  limitation: per server instance, resets on restart, not shared across
  serverless lambdas — an abuse speed bump, not a distributed guarantee.
- **Quota** — in-memory per-IP daily cap (`quota.ts`) plus a client-side soft
  counter for the UI.
- **No sensitive logging / no leaked provider text** — upstream errors are mapped
  to safe codes (`errors.ts`); auth/credit failures become `ai_unavailable`,
  everything else `upstream_error`. Raw provider messages (which can contain keys
  or prompts) are never forwarded to the client.
- **BYOK handling** — a user-supplied key is kept only in the browser
  (`byok-store.ts`) and sent per-request as `x-byok-key`. It is used to construct
  that one request's gateway provider and is never logged or persisted
  server-side.
- **Privacy of payloads** — the client downscales images before sending; the
  route retains nothing.

## Threat model summary (STRIDE)

| Threat | Consideration | Mitigation |
| --- | --- | --- |
| **Spoofing** | No accounts/auth to spoof. IP headers used only as throttling keys. | Spoofing an IP degrades to sharing a rate-limit bucket, not a privilege bypass. |
| **Tampering** | Malicious file input to the editor. | Type/size validation and safe decode (`ingest.ts`); failures are caught per file. CSP limits script/base URIs. |
| **Repudiation** | Local-only actions; no server audit is needed. | Local activity log for the user's own reference; no server-side claims to repudiate. |
| **Information disclosure** | Leaking user images or keys. | Images stay client-side; AI payloads are downscaled and unretained; provider errors are redacted; BYOK never logged. |
| **Denial of service** | Flooding AI routes; huge uploads. | Per-IP rate limit + daily quota; request size bounds; client-side file size cap (50 MB) and downscale. |
| **Elevation of privilege** | No roles or privileged operations exist server-side. | No server data store; routes only generate text via the gateway. |

## Secrets

No secrets are committed. `.env.example` documents every variable; all are
optional. AI auth is via `AI_GATEWAY_API_KEY` or Vercel OIDC on deploy, or a
client-held BYOK key — never hard-coded. CI runs a **gitleaks** secret scan and a
non-blocking `pnpm audit --prod` (see `.github/workflows/ci.yml`).

## Known limitations

- Rate limit and quota are best-effort in-memory (see above); a shared store
  would be needed for hard global limits, which v1 intentionally avoids.
- `'unsafe-inline'` in `script-src` is a pragmatic exception documented above.
