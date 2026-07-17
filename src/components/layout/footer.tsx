import { GITHUB_URL, PORTFOLIO_URL, REPO_URL } from "@/lib/site";

const FOOTER_LINKS = [
  { href: GITHUB_URL, label: "GitHub" },
  { href: PORTFOLIO_URL, label: "Portfolio" },
  { href: REPO_URL, label: "Source code" },
] as const;

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="text-sm text-ink-muted">
          Built and maintained by Kazi Musharraf. Open source for everyone.
        </p>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {FOOTER_LINKS.map((link) => (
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
        </nav>
      </div>
    </footer>
  );
}
