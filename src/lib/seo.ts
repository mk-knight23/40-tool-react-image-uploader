import type { Metadata } from "next";

interface PageMetaOptions {
  title: string;
  description: string;
  /** Absolute path from the site root, e.g. "/tool". */
  path: string;
}

/** Per-page metadata with canonical + OG/Twitter (STANDARDS §5). */
export function pageMeta({ title, description, path }: PageMetaOptions): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}
