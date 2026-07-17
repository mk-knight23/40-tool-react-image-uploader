import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { pageMeta } from "@/lib/seo";
import { PageShell } from "@/components/layout/page-shell";
import { USE_CASES } from "@/lib/content/use-cases";

export const metadata: Metadata = pageMeta({
  title: "Use cases",
  description:
    "Real jobs people bring to MK VisualVault: lighter images for the web, a social media kit, EXIF cleaning, a favicon pipeline, and marketplace photos.",
  path: "/use-cases",
});

export default function UseCasesIndexPage() {
  return (
    <PageShell
      title="Use cases"
      intro="A few complete workflows, each written for a specific job and the person doing it. Every step runs on your device."
      wide
    >
      <ul className="grid gap-4 sm:grid-cols-2">
        {USE_CASES.map((useCase) => (
          <li key={useCase.slug}>
            <Link
              href={`/use-cases/${useCase.slug}`}
              className="group flex h-full flex-col rounded-surface border border-line bg-surface p-5 shadow-1 hover:bg-surface-sunken"
            >
              <span className="text-data text-sm text-ink-faint">{useCase.audience}</span>
              <span className="mt-2 text-lg font-semibold text-ink">{useCase.title}</span>
              <span className="mt-1.5 flex-1 text-sm text-ink-muted">{useCase.description}</span>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-accent">
                See the workflow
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
