import type { Metadata } from "next";
import { SITE_URL, SITE_NAME } from "@/lib/site";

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

/** Absolute URL for a root-relative path, for JSON-LD `url`/`@id` fields. */
export function absoluteUrl(path: string): string {
  if (path === "/" || path === "") return SITE_URL;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export interface Crumb {
  name: string;
  path: string;
}

/** BreadcrumbList JSON-LD for nested pages (STANDARDS §5). */
export function breadcrumbLd(crumbs: Crumb[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  };
}

interface ArticleLdOptions {
  title: string;
  description: string;
  path: string;
  /** ISO date the article was first published. */
  datePublished: string;
  /** ISO date last edited; defaults to datePublished. */
  dateModified?: string;
}

/** Article JSON-LD for guides (STANDARDS §5). */
export function articleLd({
  title,
  description,
  path,
  datePublished,
  dateModified,
}: ArticleLdOptions): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    url: absoluteUrl(path),
    mainEntityOfPage: absoluteUrl(path),
    datePublished,
    dateModified: dateModified ?? datePublished,
    inLanguage: "en",
    author: {
      "@type": "Person",
      name: "Kazi Musharraf",
      url: "https://www.mkazi.live",
    },
    publisher: {
      "@type": "Person",
      name: "Kazi Musharraf",
      url: "https://www.mkazi.live",
    },
    isAccessibleForFree: true,
    about: SITE_NAME,
  };
}

export interface FaqItem {
  question: string;
  answer: string;
}

/** FAQPage JSON-LD for /faq (STANDARDS §5). */
export function faqLd(items: FaqItem[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

/** Serialize JSON-LD for a <script type="application/ld+json"> tag. */
export function jsonLdScript(data: Record<string, unknown>): { __html: string } {
  return { __html: JSON.stringify(data) };
}
