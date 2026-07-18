/** Crop-tick square around "VV" — the MK VisualVault brand mark (docs/DESIGN_SYSTEM.md §8.3). */
export function BrandMark({ size = 24 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="shrink-0 text-accent"
    >
      {/* Corner registration ticks */}
      <path
        d="M2 7V2h5M17 2h5v5M22 17v5h-5M7 22H2v-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <text
        x="12"
        y="16"
        textAnchor="middle"
        fontSize="9"
        fontWeight="700"
        fill="var(--vv-ink)"
        fontFamily="var(--font-mono)"
      >
        VV
      </text>
    </svg>
  );
}
