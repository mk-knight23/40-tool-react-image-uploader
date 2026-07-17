import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Breadcrumb } from "@/components/content/breadcrumb";
import { Prose } from "@/components/content/prose";
import { AdSlot } from "@/components/ads/ad-slot";
import { ViewTracker } from "@/components/analytics/view-tracker";
import { articleLd, breadcrumbLd, jsonLdScript } from "@/lib/seo";
import { relatedGuides, type GuideMeta } from "@/lib/content/guides";

interface ArticleShellProps {
  guide: GuideMeta;
  children: ReactNode;
}

/** Shared frame for a /guides/<slug> article (STANDARDS §4, §5). */
export function ArticleShell({ guide, children }: ArticleShellProps) {
  const path = `/guides/${guide.slug}`;
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Guides", path: "/guides" },
    { name: guide.title, path },
  ];
  const related = relatedGuides(guide.slug);

  const updated = new Date(guide.updated).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript(
          articleLd({
            title: guide.title,
            description: guide.description,
            path,
            datePublished: guide.published,
            dateModified: guide.updated,
          }),
        )}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript(breadcrumbLd(crumbs))}
      />
      <ViewTracker event="guide_opened" params={{ guide: guide.slug }} />

      <Breadcrumb crumbs={crumbs} />

      <header className="mt-6">
        <h1 className="text-3xl font-bold tracking-tight text-balance">{guide.title}</h1>
        <p className="text-data mt-3 text-sm text-ink-faint">
          Guide · {guide.readingMinutes} min read · Updated {updated}
        </p>
      </header>

      <div className="mt-8">
        <Prose>{children}</Prose>
      </div>

      <div className="mt-10">
        <AdSlot />
      </div>

      <footer className="mt-12 border-t border-line pt-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/guides"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
          >
            <ArrowLeft size={15} strokeWidth={2} aria-hidden="true" /> All guides
          </Link>
          <Link
            href="/tool"
            className="inline-flex h-10 items-center gap-2 rounded-control bg-accent px-5 text-sm font-medium text-on-accent hover:bg-accent-strong"
          >
            Open the tool <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
          </Link>
        </div>

        {related.length ? (
          <div className="mt-8">
            <h2 className="text-sm font-semibold text-ink">Keep reading</h2>
            <ul className="mt-3 grid gap-3 sm:grid-cols-3">
              {related.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/guides/${item.slug}`}
                    className="block h-full rounded-surface border border-line bg-surface p-4 hover:bg-surface-sunken"
                  >
                    <span className="font-medium text-ink">{item.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </footer>
    </article>
  );
}
