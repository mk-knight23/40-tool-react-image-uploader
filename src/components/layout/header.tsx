"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { BrandMark } from "@/components/layout/brand-mark";
import { SITE_NAME, REPO_URL } from "@/lib/site";
import { GitHubIcon } from "@/components/layout/icons";

const PRIMARY_ITEMS = [
  { href: "/", label: "Workbench" },
  { href: "/library", label: "Library" },
] as const;

const SECONDARY_ITEMS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/history", label: "History" },
  { href: "/settings", label: "Settings" },
] as const;

function navLinkClass(isActive: boolean): string {
  return [
    "inline-flex h-11 items-center border-b-2 px-3 text-sm transition-colors duration-[var(--motion-fast)]",
    isActive
      ? "border-accent font-semibold text-ink"
      : "border-transparent text-ink-muted hover:text-ink",
  ].join(" ");
}

export function Header() {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const isItemActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname?.startsWith(href) ?? false;
  };

  return (
    <header className="sticky top-0 z-10 border-b border-line bg-canvas/92 backdrop-blur-[8px]">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-control font-semibold tracking-tight text-ink"
        >
          <BrandMark />
          <span>{SITE_NAME}</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {PRIMARY_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isItemActive(item.href) ? "page" : undefined}
              className={navLinkClass(isItemActive(item.href))}
            >
              {item.label}
            </Link>
          ))}

          <div className="h-4 w-px bg-line mx-2" aria-hidden="true" />

          {SECONDARY_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isItemActive(item.href) ? "page" : undefined}
              className={navLinkClass(isItemActive(item.href))}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex size-9 items-center justify-center rounded-control text-ink hover:bg-surface-sunken transition-colors"
            aria-label="GitHub Repository"
          >
            <GitHubIcon size={18} className="text-ink-muted hover:text-ink transition-colors" />
          </a>
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-control text-ink hover:bg-surface-sunken md:hidden"
            aria-expanded={isMenuOpen}
            aria-controls="mobile-nav"
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            onClick={() => setIsMenuOpen((open) => !open)}
          >
            {isMenuOpen ? <X size={20} strokeWidth={1.75} /> : <Menu size={20} strokeWidth={1.75} />}
          </button>
        </div>
      </div>

      {isMenuOpen ? (
        <nav
          id="mobile-nav"
          aria-label="Main"
          className="border-t border-line bg-canvas px-4 py-3 md:hidden"
        >
          <div className="font-semibold text-2xs uppercase tracking-[0.06em] text-ink-faint px-3 mb-1">
            Workbench
          </div>
          <ul className="flex flex-col gap-0.5">
            {PRIMARY_ITEMS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isItemActive(item.href) ? "page" : undefined}
                  onClick={() => setIsMenuOpen(false)}
                  className={[
                    "flex h-11 items-center rounded-control px-3 text-sm",
                    isItemActive(item.href)
                      ? "bg-surface-sunken font-semibold text-ink"
                      : "text-ink-muted hover:bg-surface-sunken hover:text-ink",
                  ].join(" ")}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="font-semibold text-2xs uppercase tracking-[0.06em] text-ink-faint px-3 mt-3 mb-1">
            Library & Logs
          </div>
          <ul className="flex flex-col gap-0.5">
            {SECONDARY_ITEMS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isItemActive(item.href) ? "page" : undefined}
                  onClick={() => setIsMenuOpen(false)}
                  className={[
                    "flex h-11 items-center rounded-control px-3 text-sm",
                    isItemActive(item.href)
                      ? "bg-surface-sunken font-semibold text-ink"
                      : "text-ink-muted hover:bg-surface-sunken hover:text-ink",
                  ].join(" ")}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
