import type { CSSProperties } from "react";

/**
 * Prepared-but-disabled ad slot (STANDARDS §7, docs/MONETIZATION_PLAN.md).
 *
 * NEXT_PUBLIC_ADSENSE_ENABLED defaults to false, so this renders NOTHING and no
 * ad script is ever loaded. When (and only when) a real publisher ID exists and
 * the flag is turned on, it reserves fixed dimensions so enabling ads causes no
 * cumulative layout shift. It is intended only for long guide pages and the docs
 * area, never in the tool workspace.
 */
const ADSENSE_ENABLED = process.env.NEXT_PUBLIC_ADSENSE_ENABLED === "true";

interface AdSlotProps {
  /** Reserved height in px when enabled (prevents CLS). */
  height?: number;
  label?: string;
}

export function AdSlot({ height = 280, label = "Advertisement" }: AdSlotProps) {
  if (!ADSENSE_ENABLED) return null;

  const style: CSSProperties = { height, minHeight: height };
  return (
    <aside
      aria-label={label}
      className="mx-auto flex w-full max-w-prose items-center justify-center rounded-surface border border-dashed border-line text-caption text-ink-faint"
      style={style}
    >
      {/* Reserved space only. A real ad unit is injected here when a publisher ID is configured. */}
    </aside>
  );
}
