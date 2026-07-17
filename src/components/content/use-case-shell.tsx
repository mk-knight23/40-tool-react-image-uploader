import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Breadcrumb } from "@/components/content/breadcrumb";
import { Prose } from "@/components/content/prose";
import { breadcrumbLd, jsonLdScript } from "@/lib/seo";
import { relatedUseCases, type UseCaseMeta } from "@/lib/content/use-cases";

interface UseCaseShellProps {
  useCase: UseCaseMeta;
  children: ReactNode;
}

/** Shared frame for a /use-cases/<slug> page (STANDARDS §4, §5). */
export function UseCaseShell({ useCase, children }: UseCaseShellProps) {
  const path = `/use-cases/${useCase.slug}`;
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Use cases", path: "/use-cases" },
    { name: useCase.title, path },
  ];
  const related = relatedUseCases(useCase.slug);

  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript(breadcrumbLd(crumbs))}
      />

      <Breadcrumb crumbs={crumbs} />

      <header className="mt-6">
        <h1 className="text-3xl font-bold tracking-tight text-balance">{useCase.title}</h1>
        <p className="text-data mt-3 text-sm text-ink-faint">For {useCase.audience}</p>
      </header>

      <div className="mt-8">
        <Prose>{children}</Prose>
      </div>

      <footer className="mt-12 border-t border-line pt-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/use-cases"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
          >
            <ArrowLeft size={15} strokeWidth={2} aria-hidden="true" /> All use cases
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
            <h2 className="text-sm font-semibold text-ink">Related use cases</h2>
            <ul className="mt-3 grid gap-3 sm:grid-cols-3">
              {related.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/use-cases/${item.slug}`}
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
