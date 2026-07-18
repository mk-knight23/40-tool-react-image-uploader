import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";
import {
  Crop,
  Scaling,
  Minimize2,
  Replace,
  ShieldOff,
  SlidersHorizontal,
  Palette,
  Grid2x2,
  Library,
  ArrowRight,
} from "lucide-react";
import { pageMeta } from "@/lib/seo";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { Workspace } from "@/components/tool/workspace";

export const metadata: Metadata = pageMeta({
  title: "Local-first image toolkit",
  description:
    "Crop, resize, compress, convert, strip EXIF, generate favicons, and extract palettes — all in your browser. No uploads, no accounts.",
  path: "/",
});

const FEATURES = [
  { icon: Crop, title: "Crop, rotate, flip", body: "Aspect presets from square to 16:9 plus a circular profile crop, with keyboard and numeric controls." },
  { icon: Scaling, title: "Resize", body: "By pixels, percent, or social/hero/thumbnail presets. Stepped downscaling keeps edges crisp." },
  { icon: Minimize2, title: "Compress", body: "A quality slider with a live output-size readout and the exact byte delta against the original." },
  { icon: Replace, title: "Convert", body: "PNG, JPEG, and WebP always; AVIF when your browser can actually encode it — never a renamed fake." },
  { icon: ShieldOff, title: "Strip metadata", body: "Re-encoding through canvas removes EXIF, GPS, XMP, and IPTC. The tool parses the file to prove it." },
  { icon: SlidersHorizontal, title: "Before / after", body: "A draggable divider compares the original against your edit, fully operable by keyboard." },
  { icon: Palette, title: "Extract palettes", body: "Pull up to six dominant colors from any image and copy them as hex, CSS variables, or JSON." },
  { icon: Grid2x2, title: "Favicon set", body: "One image becomes a multi-size .ico, PNGs from 16 to 512 px, and a web manifest snippet — zipped." },
  { icon: Library, title: "Local library", body: "Albums, tags, favorites, search, duplicate detection, and a real storage dashboard in IndexedDB." },
];

const STEPS = [
  { n: "01", title: "Drop or paste", body: "Add images by drag-and-drop, file picker, or pasting a screenshot. Batches are fine." },
  { n: "02", title: "Edit locally", body: "Crop, resize, compress, convert, and clean. Every pixel operation runs on your device." },
  { n: "03", title: "Export", body: "Download a single file or a zip. Nothing was ever sent to a server." },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: SITE_NAME,
  url: SITE_URL,
  applicationCategory: "MultimediaApplication",
  operatingSystem: "Any modern web browser",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  description:
    "Local-first image toolkit: crop, resize, compress, convert, strip EXIF, generate favicons, and extract palettes in the browser.",
  author: { "@type": "Person", name: "Kazi Musharraf", url: "https://www.mkazi.live" },
  isAccessibleForFree: true,
};

export default function HomePage() {
  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* hero */}
      <section className="mx-auto max-w-6xl px-4 pb-12 pt-16 sm:px-6 lg:pt-20 text-center flex flex-col items-center">
        <span className="rounded-full border border-success/35 bg-success-soft px-3 py-1 text-xs font-semibold uppercase tracking-[0.06em] text-success">
          Local-first · Zero Uploads
        </span>
        <h1 className="mt-6 max-w-3xl text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl text-balance">
          An image workbench that runs entirely in your browser.
        </h1>
        <p className="mt-4 max-w-2xl text-base sm:text-lg text-ink-muted">
          Crop, resize, compress, convert, clean metadata, and generate favicon packages locally.
          No account, no server, no catch — the pixels stay on your machine.
        </p>
      </section>

      {/* Embedded Workspace */}
      <div id="workbench" className="mx-auto max-w-[95rem] mb-16">
        <Suspense fallback={<div className="h-96 rounded-xl border border-line bg-surface-sunken animate-pulse" />}>
          <Workspace />
        </Suspense>
      </div>

      {/* features */}
      <section className="border-t border-line bg-surface-sunken/40">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-center">Everything runs on your device</h2>
          <p className="mt-2 text-center text-ink-muted">
            Nine tools that actually do the work — no cosmetic sliders, no imaginary AI on this page.
          </p>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => (
              <li key={feature.title} className="rounded-surface border border-line bg-surface p-5 shadow-1 hover:shadow-md transition-all">
                <feature.icon size={22} strokeWidth={1.75} className="text-accent" aria-hidden="true" />
                <h3 className="mt-3 font-semibold text-ink">{feature.title}</h3>
                <p className="mt-1.5 text-xs sm:text-sm text-ink-muted leading-relaxed">{feature.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* how it works */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-center">How it works</h2>
        <ol className="mt-10 grid gap-6 sm:grid-cols-3">
          {STEPS.map((step) => (
            <li key={step.n} className="bg-surface border border-line p-5 rounded-xl shadow-sm">
              <p className="text-data text-sm font-bold text-accent">{step.n}</p>
              <h3 className="mt-2 text-lg font-semibold text-ink">{step.title}</h3>
              <p className="mt-1.5 text-xs sm:text-sm text-ink-muted leading-relaxed">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* privacy */}
      <section className="border-t border-line bg-surface">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-20">
          <div>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">Your images never leave the browser</h2>
            <p className="mt-3 text-xs sm:text-sm text-ink-muted leading-relaxed">
              There is no upload endpoint. Files are decoded, edited, and stored in your browser&apos;s
              own IndexedDB. The only time a picture can leave is an optional AI assist you trigger by
              hand — and even then it is downscaled and stripped of metadata first.
            </p>
            <Link
              href="/privacy"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
            >
              Read the privacy details <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
            </Link>
          </div>
          <ul className="space-y-3 self-center text-xs sm:text-sm">
            {[
              "No sign-up and no tracking by default.",
              "All processing uses canvas / OffscreenCanvas locally.",
              "Clear every byte with one control in settings.",
              "Open source under the MIT license.",
            ].map((point) => (
              <li key={point} className="flex items-start gap-2 rounded-control bg-surface-sunken px-4 py-3">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
