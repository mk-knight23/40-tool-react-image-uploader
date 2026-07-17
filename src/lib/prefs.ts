import type { OutputFormat } from "@/lib/imaging/types";

/** Tiny preferences only — images live in IndexedDB, never here (STANDARDS §1). */
export interface Prefs {
  defaultFormat: OutputFormat;
  /** 0–1 encoder quality for lossy formats. */
  defaultQuality: number;
  /** When false, no activity entries are written (privacy control). */
  historyEnabled: boolean;
  /** Analytics consent — default declined (STANDARDS §6). */
  analyticsConsent: boolean;
  /**
   * Whether the user has made an explicit consent choice yet. The cookie banner
   * shows only while this is false; once true it never reappears unless the user
   * resets the choice at /cookies or /settings.
   */
  consentDecided: boolean;
}

export const DEFAULT_PREFS: Prefs = {
  defaultFormat: "webp",
  defaultQuality: 0.82,
  historyEnabled: true,
  analyticsConsent: false,
  consentDecided: false,
};

const PREFS_KEY = "vv-prefs";

export function getPrefs(): Prefs {
  if (typeof window === "undefined") return { ...DEFAULT_PREFS };
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return { ...DEFAULT_PREFS };
    const parsed = JSON.parse(raw) as Partial<Prefs>;
    return { ...DEFAULT_PREFS, ...parsed };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function setPrefs(update: Partial<Prefs>): Prefs {
  const next = { ...getPrefs(), ...update };
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(next));
  } catch {
    // Storage unavailable — preferences apply for this session only.
  }
  return next;
}
