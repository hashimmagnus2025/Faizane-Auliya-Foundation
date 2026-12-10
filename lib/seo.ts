import type { Metadata } from "next";
import { foundation } from "@/content/site";

/**
 * Builds consistent per-page metadata: canonical URL + OpenGraph + Twitter,
 * derived from the page's own title/description. Keeps titles/descriptions
 * unique and avoids duplication across routes.
 */
export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  const canonical = path === "/" ? "/" : path;
  const ogTitle = `${title} · ${foundation.shortName}`;
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      type: "website",
      locale: "en_IN",
      url: canonical,
      siteName: foundation.name,
      title: ogTitle,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description,
    },
  };
}
