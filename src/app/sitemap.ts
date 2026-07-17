import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

const ROUTES = [
  "",
  "/tool",
  "/library",
  "/dashboard",
  "/history",
  "/settings",
  "/docs",
  "/privacy",
  "/about",
  "/creator",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return ROUTES.map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: route === "" ? 1 : route === "/tool" ? 0.9 : 0.6,
  }));
}
