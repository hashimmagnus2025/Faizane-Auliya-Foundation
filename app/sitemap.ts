import type { MetadataRoute } from "next";
import { siteUrl } from "@/content/site";

/**
 * Sitemap of indexable public routes. No invented lastModified — we use the
 * build time as a single honest reference. Priorities reflect intent, not any
 * claimed ranking.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const routes: Array<{ path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] }> = [
    { path: "/", priority: 1.0, changeFrequency: "monthly" },
    { path: "/about", priority: 0.8, changeFrequency: "yearly" },
    { path: "/activities", priority: 0.9, changeFrequency: "monthly" },
    { path: "/team", priority: 0.7, changeFrequency: "yearly" },
    { path: "/gallery", priority: 0.6, changeFrequency: "monthly" },
    { path: "/donate", priority: 0.9, changeFrequency: "monthly" },
    { path: "/testimonials", priority: 0.5, changeFrequency: "monthly" },
    { path: "/contact", priority: 0.7, changeFrequency: "yearly" },
  ];

  return routes.map((r) => ({
    url: `${siteUrl}${r.path}`,
    lastModified: now,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));
}
