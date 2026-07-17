/** Use-case registry — drives /use-cases index, per-page metadata, and sitemap. */
export interface UseCaseMeta {
  slug: string;
  title: string;
  /** Short meta description (also the index card body). */
  description: string;
  /** Who this page is written for (from PRODUCT_SPEC personas). */
  audience: string;
}

export const USE_CASES: UseCaseMeta[] = [
  {
    slug: "web-performance-images",
    title: "Ship lighter images for a faster website",
    description:
      "Resize to the size you actually render, convert to WebP, and compress to a byte budget — all before the files hit your repo.",
    audience: "Indie web developers and anyone tuning page weight.",
  },
  {
    slug: "social-media-kit",
    title: "Build a social media image kit from one shoot",
    description:
      "Crop and resize a single set of photos into square, story, post, and thumbnail sizes, then export them together as a zip.",
    audience: "Content creators and social media managers.",
  },
  {
    slug: "privacy-exif-cleaning",
    title: "Remove location and camera data before sharing",
    description:
      "Strip EXIF, GPS, and XMP from photos entirely in your browser, and verify the file is clean instead of taking it on faith.",
    audience: "Privacy-conscious professionals and cautious sharers.",
  },
  {
    slug: "favicon-pipeline",
    title: "Generate a complete favicon set for a new site",
    description:
      "Turn one logo into the .ico, apple-touch, and manifest icons a modern site needs, packaged as a single download.",
    audience: "Developers setting up a new project.",
  },
  {
    slug: "marketplace-listings",
    title: "Prepare clean product photos for a marketplace",
    description:
      "Crop to a consistent square, compress to the platform's limit, and generate sensible filenames for a batch of product shots.",
    audience: "Small-business sellers and marketers.",
  },
];

export function getUseCase(slug: string): UseCaseMeta | undefined {
  return USE_CASES.find((useCase) => useCase.slug === slug);
}

/** Up to `count` other use-cases, for the "related" section. */
export function relatedUseCases(slug: string, count = 3): UseCaseMeta[] {
  return USE_CASES.filter((useCase) => useCase.slug !== slug).slice(0, count);
}
