import Link from "next/link";
import { GITHUB_URL, PORTFOLIO_URL, REPO_URL } from "@/lib/site";

const INTERNAL_LINKS = [
  { href: "/tool", label: "Tool" },
  { href: "/library", label: "Library" },
  { href: "/docs", label: "Docs" },
  { href: "/about", label: "About" },
  { href: "/privacy", label: "Privacy" },
  { href: "/creator", label: "Creator" },
] as const;

const EXTERNAL_LINKS = [
  { href: GITHUB_URL, label: "GitHub" },
  { href: PORTFOLIO_URL, label: "Portfolio" },
  { href: REPO_URL, label: "Source code" },
] as const;

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6">
        <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2">
          {INTERNAL_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm text-ink-muted underline-offset-4 hover:text-ink hover:underline"
            >
              {link.label}
            </Link>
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
