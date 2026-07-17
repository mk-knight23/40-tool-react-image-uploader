import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { PageShell } from "@/components/layout/page-shell";

export const metadata: Metadata = pageMeta({
  title: "Changelog",
  description:
    "What changed in MK VisualVault, newest first. Real changes only — no roadmap items dressed up as shipped features.",
  path: "/changelog",
});

interface Release {
  version: string;
  date: string;
  summary: string;
  changes: { kind: "Added" | "Changed" | "Removed" | "Fixed"; items: string[] }[];
}

const RELEASES: Release[] = [
  {
    version: "2.0.0",
    date: "2026-07-17",
    summary:
      "A full rebuild. Version 1 was a Vite and Firebase app with cosmetic controls and dead cloud features; version 2 is a local-first Next.js app where every tool actually does the work in your browser.",
    changes: [
      {
        kind: "Added",
        items: [
          "Real crop, rotate, and flip with aspect presets and keyboard control.",
          "Resize by pixels, percent, or preset, with high-quality downscaling.",
          "Compress with a live output-size readout and the exact byte delta.",
          "Convert between PNG, JPEG, and WebP, with runtime-detected AVIF export.",
          "Metadata detection and guaranteed EXIF/GPS removal via re-encoding.",
          "Favicon generator: multi-size .ico, PNGs, and a manifest snippet as a zip.",
          "Color palette extraction and a keyboard-accessible before/after compare.",
          "A local library with albums, tags, favorites, search, duplicate detection, and a storage dashboard, all in IndexedDB.",
          "Optional AI assists that run only on an explicit action and store nothing.",
          "Guides, use-cases, docs, and the full set of policy pages.",
        ],
      },
      {
        kind: "Removed",
        items: [
          "Firebase, cloud sync, and the public gallery — the tool has no backend for your files.",
          "Cosmetic sliders and imaginary AI that did nothing in version 1.",
        ],
      },
      {
        kind: "Changed",
        items: [
          "Rebuilt on Next.js with a local-first architecture and a new design system.",
          "Analytics are now off by default and consent-gated, sending only counts and durations.",
        ],
      },
    ],
  },
];

export default function ChangelogPage() {
  return (
    <PageShell
      title="Changelog"
      intro="What actually shipped, newest first. Planned work lives in the repository, not here."
    >
      <div className="space-y-12">
        {RELEASES.map((release) => (
          <section key={release.version}>
            <div className="flex flex-wrap items-baseline gap-3">
              <h2 className="text-2xl font-semibold text-ink">{release.version}</h2>
              <span className="text-data text-sm text-ink-faint">{release.date}</span>
            </div>
            <p className="mt-2 max-w-prose text-ink-muted">{release.summary}</p>

            <div className="mt-6 space-y-6">
              {release.changes.map((group) => (
                <div key={group.kind}>
                  <h3 className="text-sm font-semibold uppercase tracking-wide text-ink">
                    {group.kind}
                  </h3>
                  <ul className="mt-2 list-disc space-y-1.5 pl-5 text-ink-muted">
                    {group.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      <p className="mt-12 text-sm text-ink-muted">
        The full commit history and open work are on{" "}
        <Link href="/open-source" className="font-medium text-accent hover:underline">
          the repository
        </Link>
        .
      </p>
    </PageShell>
  );
}
