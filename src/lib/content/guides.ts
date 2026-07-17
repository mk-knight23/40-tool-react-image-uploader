/** Guide registry — drives /guides index, per-guide metadata, sitemap, and JSON-LD. */
export interface GuideMeta {
  slug: string;
  title: string;
  /** Short meta description (also used for OG + the index card). */
  description: string;
  /** Rough reading time shown in the film-edge data voice. */
  readingMinutes: number;
  /** ISO publish date. All guides shipped with the v2 rebuild. */
  published: string;
  /** ISO last-edited date. */
  updated: string;
}

export const GUIDES: GuideMeta[] = [
  {
    slug: "compress-images-for-web",
    title: "How to compress images for the web without wrecking quality",
    description:
      "A practical walkthrough of choosing a format, reading the live size delta, and hitting a page-weight budget with the compress panel.",
    readingMinutes: 6,
    published: "2026-07-10",
    updated: "2026-07-17",
  },
  {
    slug: "png-vs-webp-vs-avif",
    title: "PNG vs WebP vs AVIF: which format to actually ship",
    description:
      "When each format wins, why AVIF is feature-detected, and how to test the trade-off yourself in a couple of minutes.",
    readingMinutes: 7,
    published: "2026-07-10",
    updated: "2026-07-17",
  },
  {
    slug: "strip-exif-before-sharing",
    title: "Strip EXIF and GPS data before you share a photo",
    description:
      "What metadata your camera writes, why re-encoding removes it, and how to verify a file is clean instead of trusting a claim.",
    readingMinutes: 6,
    published: "2026-07-11",
    updated: "2026-07-17",
  },
  {
    slug: "favicon-from-logo",
    title: "Make a full favicon set from one logo",
    description:
      "Turn a single square image into a multi-size .ico, the PNGs modern browsers want, and a manifest snippet you can paste in.",
    readingMinutes: 7,
    published: "2026-07-11",
    updated: "2026-07-17",
  },
  {
    slug: "batch-resize-for-social",
    title: "Batch-resize one shoot for every social platform",
    description:
      "Use aspect presets and batch export to turn a folder of photos into square, story, and thumbnail sizes without redoing the work.",
    readingMinutes: 6,
    published: "2026-07-12",
    updated: "2026-07-17",
  },
  {
    slug: "extract-brand-palette",
    title: "Extract a brand palette from a reference image",
    description:
      "How median-cut quantization pulls dominant colors, and how to copy them as hex, CSS variables, or JSON for a design system.",
    readingMinutes: 6,
    published: "2026-07-12",
    updated: "2026-07-17",
  },
  {
    slug: "dedupe-photo-library",
    title: "Find and clear duplicate photos in your library",
    description:
      "How content hashing catches duplicates on import, and how to use the storage dashboard to reclaim space honestly.",
    readingMinutes: 5,
    published: "2026-07-13",
    updated: "2026-07-17",
  },
  {
    slug: "alt-text-that-works",
    title: "Write alt text that actually helps",
    description:
      "The difference between decorative and meaningful images, a repeatable pattern for writing alt text, and where the optional AI assist fits.",
    readingMinutes: 7,
    published: "2026-07-13",
    updated: "2026-07-17",
  },
];

export function getGuide(slug: string): GuideMeta | undefined {
  return GUIDES.find((guide) => guide.slug === slug);
}

/** Up to `count` other guides, for the "keep reading" section. */
export function relatedGuides(slug: string, count = 3): GuideMeta[] {
  return GUIDES.filter((guide) => guide.slug !== slug).slice(0, count);
}
