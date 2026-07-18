# Deployment — MK VisualVault

Target production domain: **https://visualvault.mkazi.live**

> **Ownership note (STANDARDS §14).** Deployment and production verification are
> orchestrator-owned. Squad agents do **not** deploy. This document is the
> runbook the orchestrator (or maintainer) follows. `mkazi.live` is **not** in
> this environment's Vercel account; deploy to a `*.vercel.app` URL first and
> attach the custom domain separately.

## Prerequisites

- Node 20+ (Node 22 recommended), pnpm.
- A clean `rebuild/v2` (soon `main`) that passes locally: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`.
- Vercel CLI authenticated (this environment: `kazi-reprime`).

## Platform

Standard Next.js 16 App Router app — deploy on **Vercel** (recommended) or any
host that runs `next build` + `next start`. No database, no object storage, no
background workers to provision. The only server-side runtime is the two AI
routes under `/api/ai/*`, which are stateless.

## Build & run

```bash
pnpm install --frozen-lockfile
pnpm build          # next build (Turbopack)
pnpm start -p 3104  # serve the production build (local port used by this squad)
```

On Vercel, the framework preset builds with `next build` and serves
automatically; no custom start command is needed.

## Environment variables

All variables are **optional** — the app builds and the tool works fully (its
deterministic, non-AI path) with none set. Configure per environment in the
Vercel project settings (or `.env.local` for local). See `.env.example`.

| Variable | Scope | Purpose | Default if unset |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | public | Canonical origin for SEO (metadataBase, canonicals, sitemap, robots) | `https://visualvault.mkazi.live` |
| `NEXT_PUBLIC_GTM_ID` | public | Google Tag Manager container id | unset ⇒ no analytics script, `track()` is a no-op |
| `NEXT_PUBLIC_ADSENSE_ENABLED` | public | Ad slot flag | `false` ⇒ no ad script |
| `AI_GATEWAY_API_KEY` | server | AI Gateway auth | unset ⇒ AI routes return `ai_unavailable`; on Vercel, OIDC supplies this at deploy time |
| `AI_MODEL` | server | Fast model gateway string | `anthropic/claude-haiku-4.5` |
| `AI_MODEL_QUALITY` | server | Quality model gateway string | `anthropic/claude-sonnet-4.5` |

Notes:
- Analytics require **all** of: production build, a set `NEXT_PUBLIC_GTM_ID`, and explicit user consent. Set the id only when you intend to enable analytics.
- For AI on Vercel you usually need **no** key — OIDC provides gateway auth on deploy. Set `AI_GATEWAY_API_KEY` only for local AI or non-OIDC hosts.

## Recommended sequence (orchestrator)

1. Confirm the branch passes locally: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build` (GitHub Actions have been removed; see `TEST_REPORT.md` for the suite breakdown).
2. Deploy a **preview** to `*.vercel.app`. Verify the smoke surfaces there (below).
3. Set production env vars (leave `AI_GATEWAY_API_KEY` unset if using OIDC).
4. Promote to production on the `*.vercel.app` domain.
5. Attach `visualvault.mkazi.live` (DNS/domain step — orchestrator-owned; do not change DNS from a squad agent).
6. Set `NEXT_PUBLIC_SITE_URL=https://visualvault.mkazi.live` in production so canonicals/sitemap use the real origin.

## Post-deploy verification checklist

- `/`, `/tool`, `/dashboard`, `/library`, `/history`, `/settings` load without console errors.
- `/tool`: upload → resize/rotate → export works (deterministic, no AI key needed).
- `/robots.txt` disallows `/api/`; `/sitemap.xml` lists the expected URLs with the production origin.
- `/opengraph-image` returns `image/png`; OG/Twitter tags reference the production origin.
- JSON-LD present: `WebApplication` (`/`), `FAQPage` (`/faq`), `Article` (guides), `BreadcrumbList` (nested), `Person` (`/creator`).
- Footer shows the exact creator attribution on every route (STANDARDS §3).
- `/.well-known/security.txt` resolves; `Expires` is in the future.
- AI: with OIDC/key set, run one capability and confirm a real result; without, confirm the honest `ai_unavailable` state and the deterministic fallback.
- Analytics: with consent declined, confirm no GTM network request; with consent accepted (and id set), confirm GTM loads.

## Rollback

Vercel keeps immutable deployments — roll back by promoting the previous good
deployment in the dashboard (or `vercel rollback`). No data migration is
involved because there is no server database; user data is local to each browser
and unaffected by a rollback.

## Legacy workflows

Five v1-era workflow files (`deploy.yml`, `production-deployment.yml`,
`autonomous-evolution.yml`, `continuous-evolution.yml`, `evolution.yml`) have
been **removed** from `.github/workflows/`. Two were self-modifying "Evolution
Bot" jobs on 2h / 6h crons that ran `git commit` + `git push` back to the
branch; two were conflicting deploy pipelines (`deploy.yml` targeted GitHub
Pages via `npm ci` + `./dist`, wrong for this pnpm/Vercel Next.js app). They
were inert on the never-pushed `rebuild/v2` branch but would have activated on a
merge to `main`. GitHub Actions have now been removed entirely from this repo
(the single-branch consolidation drops CI-as-code); verification runs locally via
`pnpm typecheck / lint / test / build`. See TEST_REPORT.md for the suite breakdown.
