"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { BrandMark } from "@/components/layout/brand-mark";
import { SITE_NAME } from "@/lib/site";

const NAV_ITEMS = [
  { href: "/tool", label: "Tool" },
  { href: "/library", label: "Library" },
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
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={pathname === item.href ? "page" : undefined}
              className={navLinkClass(pathname?.startsWith(item.href) ?? false)}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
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
          className="border-t border-line bg-canvas px-4 py-2 md:hidden"
        >
          <ul>
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={pathname === item.href ? "page" : undefined}
                  onClick={() => setIsMenuOpen(false)}
                  className={[
                    "flex h-11 items-center rounded-control px-3 text-sm",
                    pathname?.startsWith(item.href)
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
