import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { pageMeta } from "@/lib/seo";
import { PageShell } from "@/components/layout/page-shell";
import { GUIDES } from "@/lib/content/guides";

export const metadata: Metadata = pageMeta({
  title: "Guides",
  description:
    "Practical, product-specific guides on compressing images, choosing formats, stripping EXIF, generating favicons, and more — written for real tasks.",
  path: "/guides",
});

export default function GuidesIndexPage() {
  return (
    <PageShell
      title="Guides"
      intro="Step-by-step walkthroughs for the jobs people actually bring to VisualVault. Every one is written for this tool, with concrete steps and honest limits."
      wide
    >
      <ul className="grid gap-4 sm:grid-cols-2">
        {GUIDES.map((guide) => (
          <li key={guide.slug}>
            <Link
              href={`/guides/${guide.slug}`}
              className="group flex h-full flex-col rounded-surface border border-line bg-surface p-5 shadow-1 hover:bg-surface-sunken"
            >
              <span className="text-data text-sm text-ink-faint">{guide.readingMinutes} min read</span>
              <span className="mt-2 text-lg font-semibold text-ink">{guide.title}</span>
              <span className="mt-1.5 flex-1 text-sm text-ink-muted">{guide.description}</span>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-accent">
                Read guide
                <ArrowRight
                  size={15}
                  strokeWidth={2}
                  aria-hidden="true"
                  className="transition-transform duration-[var(--motion-fast)] group-hover:translate-x-0.5"
                />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </PageShell>
  );
}
