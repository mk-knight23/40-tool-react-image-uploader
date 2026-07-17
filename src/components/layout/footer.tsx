import Link from "next/link";
import { GITHUB_URL, PORTFOLIO_URL, REPO_URL } from "@/lib/site";

const LINK_GROUPS: { heading: string; links: { href: string; label: string }[] }[] = [
  {
    heading: "Product",
    links: [
      { href: "/tool", label: "Tool" },
      { href: "/library", label: "Library" },
      { href: "/dashboard", label: "Dashboard" },
      { href: "/settings", label: "Settings" },
    ],
  },
  {
    heading: "Learn",
    links: [
      { href: "/docs", label: "Docs" },
      { href: "/guides", label: "Guides" },
      { href: "/use-cases", label: "Use cases" },
      { href: "/faq", label: "FAQ" },
      { href: "/changelog", label: "Changelog" },
    ],
  },
  {
    heading: "Project",
    links: [
      { href: "/about", label: "About" },
      { href: "/creator", label: "Creator" },
      { href: "/open-source", label: "Open source" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    heading: "Legal",
    links: [
      { href: "/privacy", label: "Privacy" },
      { href: "/terms", label: "Terms" },
      { href: "/cookies", label: "Cookies" },
    ],
  },
];

const EXTERNAL_LINKS = [
  { href: GITHUB_URL, label: "GitHub" },
  { href: PORTFOLIO_URL, label: "Portfolio" },
  { href: REPO_URL, label: "Source code" },
] as const;

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6">
        <nav
          aria-label="Footer"
          className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4"
        >
          {LINK_GROUPS.map((group) => (
            <div key={group.heading}>
              <h2 className="text-caption font-semibold uppercase tracking-wide text-ink-faint">
                {group.heading}
              </h2>
              <ul className="mt-3 space-y-2">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-ink-muted underline-offset-4 hover:text-ink hover:underline"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <div className="flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-ink-muted">
            Built and maintained by Kazi Musharraf. Open source for everyone.
          </p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {EXTERNAL_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-ink-muted underline-offset-4 hover:text-ink hover:underline"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
