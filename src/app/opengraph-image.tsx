import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/site";

/**
 * Static, site-wide Open Graph image (STANDARDS §5). Rendered locally by
 * next/og at build/runtime with no external service or font fetch — the
 * "Darkroom" theme: near-black canvas, one amber accent, crop-tick brand mark.
 */
export const alt = "MK VisualVault — local-first image toolkit";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const CANVAS = "#0C0A09";
const SURFACE = "#141211";
const INK = "#FAFAF9";
const INK_MUTED = "#A8A29E";
const ACCENT = "#FBBF24";
const LINE = "#292524";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: CANVAS,
          padding: "72px",
          fontFamily: "sans-serif",
        }}
      >
        {/* brand row */}
        <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "96px",
              height: "96px",
              border: `4px solid ${ACCENT}`,
              borderRadius: "4px",
              color: ACCENT,
              fontSize: "44px",
              fontWeight: 700,
              letterSpacing: "-2px",
            }}
          >
            VV
          </div>
          <div
            style={{
              display: "flex",
              color: INK_MUTED,
              fontSize: "28px",
              letterSpacing: "1px",
            }}
          >
            Local-first · open source
          </div>
        </div>

        {/* headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          <div
            style={{
              display: "flex",
              color: INK,
              fontSize: "76px",
              fontWeight: 700,
              lineHeight: 1.05,
              letterSpacing: "-2px",
              maxWidth: "960px",
            }}
          >
            An image workbench that never uploads your photos.
          </div>
          <div
            style={{
              display: "flex",
              color: INK_MUTED,
              fontSize: "32px",
              lineHeight: 1.4,
              maxWidth: "860px",
            }}
          >
            Crop, resize, compress, convert, clean, and organize images entirely in your browser.
          </div>
        </div>

        {/* footer row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: `2px solid ${LINE}`,
            paddingTop: "28px",
          }}
        >
          <div style={{ display: "flex", color: INK, fontSize: "30px", fontWeight: 600 }}>
            {SITE_NAME}
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "16px",
              backgroundColor: SURFACE,
              border: `1px solid ${LINE}`,
              borderRadius: "8px",
              padding: "12px 20px",
              color: ACCENT,
              fontSize: "26px",
            }}
          >
            visualvault.mkazi.live
          </div>
        </div>
      </div>
    ),
    size,
  );
}
