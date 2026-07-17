import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { GUIDES } from "@/lib/content/guides";
import { USE_CASES } from "@/lib/content/use-cases";

/** Top-level and app routes. Guides and use-cases are appended from their registries. */
const STATIC_ROUTES = [
  "",
  "/tool",
  "/library",
  "/dashboard",
  "/history",
  "/settings",
  "/docs",
  "/guides",
  "/use-cases",
  "/faq",
  "/changelog",
  "/about",
  "/creator",
  "/open-source",
  "/privacy",
  "/terms",
  "/cookies",
  "/contact",
];

function priorityFor(route: string): number {
  if (route === "") return 1;
  if (route === "/tool") return 0.9;
  if (route === "/guides" || route === "/use-cases" || route === "/docs") return 0.7;
  return 0.6;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: priorityFor(route),
  }));

  const guideEntries: MetadataRoute.Sitemap = GUIDES.map((guide) => ({
    url: `${SITE_URL}/guides/${guide.slug}`,
    lastModified: new Date(guide.updated),
    changeFrequency: "yearly",
    priority: 0.6,
  }));

  const useCaseEntries: MetadataRoute.Sitemap = USE_CASES.map((useCase) => ({
    url: `${SITE_URL}/use-cases/${useCase.slug}`,
    lastModified: now,
    changeFrequency: "yearly",
    priority: 0.6,
  }));

  return [...staticEntries, ...guideEntries, ...useCaseEntries];
}
