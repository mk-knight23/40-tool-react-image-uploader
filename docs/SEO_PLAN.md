# SEO_PLAN.md — MK VisualVault

How search and machine discoverability are handled (STANDARDS §5). Everything
here is implemented in the repo; this document is the map, not a wishlist.

## Canonical origin

- `NEXT_PUBLIC_SITE_URL` drives every absolute URL. Default:
  `https://visualvault.mkazi.live` (`src/lib/site.ts`).
- `metadataBase` is set from it in `src/app/layout.tsx`, so all canonical and OG
  URLs resolve to the production origin regardless of the deploy host.

## Per-page metadata

- `pageMeta({ title, description, path })` in `src/lib/seo.ts` produces a unique
  title, description, `alternates.canonical`, Open Graph, and Twitter card for
  each route. Every page exports its own `metadata`.
- The root layout sets a title template (`%s · MK VisualVault`), default
  description, author, and OG site name.

## Structured data (JSON-LD)

| Type | Where | Source |
| --- | --- | --- |
| `WebApplication` | `/` | inline in `src/app/page.tsx` |
| `FAQPage` | `/faq` | `faqLd()` in `src/lib/seo.ts` |
| `Article` | every `/guides/*` | `articleLd()` via `ArticleShell` |
| `BreadcrumbList` | `/guides/*`, `/use-cases/*`, `/faq` | `breadcrumbLd()` |
| `Person` | `/creator` | inline in `src/app/creator/page.tsx` |

## Sitemap & robots

- `src/app/sitemap.ts` enumerates all top-level routes and appends every guide
  and use-case from their registries, so new content is included automatically.
- `src/app/robots.ts` allows everything except `/api/` (stateless AI routes,
  not content) and points at the sitemap.

## Machine-readable extras

- `public/llms.txt` — a plain-language map of the product and every page for LLMs.
- `public/humans.txt` — author and stack credits.
- `public/.well-known/security.txt` — disclosure contacts with an `Expires` field
  (RFC 9116).

## Open Graph image

- `src/app/opengraph-image.tsx` renders a static 1200×630 PNG locally with
  `next/og` (no external service, no font fetch). It applies site-wide; per-page
  metadata supplies the title/description.

## Internal linking

- The footer groups links to product, learn (docs/guides/use-cases/faq/
  changelog), project, and legal pages on every route.
- Guides link to related guides, the tool, and relevant use-cases; use-cases link
  to related use-cases, guides, and the tool. This keeps tool ↔ guides ↔
  use-cases connected (STANDARDS §5).

## Semantics & accessibility

- Semantic HTML (`article`, `nav`, `dl`, headings in order), descriptive URLs,
  `text-balance` on headings, and a prose measure of 65–75ch. Accessibility
  details live in `DESIGN_SYSTEM.md` §9.

## Not done here (out of scope this phase)

- No third-party SEO tooling, no submitted sitemaps, no backlink work. Production
  verification (live canonical checks, Search Console) is orchestrator-owned.
