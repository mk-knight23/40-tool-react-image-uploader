"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

type Theme = "light" | "dark";

function getCurrentTheme(): Theme {
  if (typeof document === "undefined") return "light";
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read the theme the no-flash script set, after hydration
    setTheme(getCurrentTheme());
  }, []);

  function toggle() {
    const next: Theme = getCurrentTheme() === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("vv-theme", next);
    } catch {
      // Storage unavailable (private mode) — theme still applies for the session.
    }
    setTheme(next);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className="inline-flex size-11 items-center justify-center rounded-control text-ink hover:bg-surface-sunken"
      aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
    >
      {/* Render both icons via CSS visibility so SSR markup is theme-agnostic (no hydration flash). */}
      <Sun size={20} strokeWidth={1.75} className="hidden dark:block" />
      <Moon size={20} strokeWidth={1.75} className="block dark:hidden" />
    </button>
  );
}
