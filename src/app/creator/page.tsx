import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { PageShell } from "@/components/layout/page-shell";
import { GITHUB_URL, PORTFOLIO_URL, REPO_URL } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Creator",
  description: "MK VisualVault is built and maintained by Kazi Musharraf — AI Engineer, Full-Stack Developer, Open-Source Builder.",
  path: "/creator",
});

const personLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Kazi Musharraf",
  url: PORTFOLIO_URL,
  jobTitle: "AI Engineer, Full-Stack Developer, Open-Source Builder",
  sameAs: [GITHUB_URL, PORTFOLIO_URL],
};

const LINKS = [
  { href: PORTFOLIO_URL, label: "Portfolio — mkazi.live" },
  { href: GITHUB_URL, label: "GitHub — mk-knight23" },
  { href: REPO_URL, label: "This project's source" },
];

export default function CreatorPage() {
  return (
    <PageShell
      title="Kazi Musharraf"
      intro="AI Engineer · Full-Stack Developer · Open-Source Builder"
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }} />
      <div className="space-y-6 text-ink-muted">
        <p className="leading-relaxed">
          I build working software and ship it. MK VisualVault is part of a small suite of
          local-first, open-source tools I maintain — practical utilities that respect your data by
          doing the work on your device instead of a server.
        </p>
        <p className="leading-relaxed">
          This project is open source under the MIT license. Issues, ideas, and pull requests are
          welcome on the repository.
        </p>
        <ul className="space-y-2">
          {LINKS.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center rounded-control border border-line-strong px-4 py-2 font-medium text-ink hover:bg-surface-sunken"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </PageShell>
  );
}
