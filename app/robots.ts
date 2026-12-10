import type { MetadataRoute } from "next";
import { siteUrl } from "@/content/site";

/** Allows all public content; points crawlers to the sitemap. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Next internals only; nothing user-facing or asset-related is blocked.
        disallow: ["/api/"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
