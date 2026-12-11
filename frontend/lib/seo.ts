import type { Metadata } from "next";
import { foundation } from "@/content/site";
import { getPageSeo } from "@/lib/content-api";

const BACKEND_ASSET_URL = process.env.NEXT_PUBLIC_BACKEND_ASSET_URL || "http://localhost:5000";

/**
 * Builds consistent per-page metadata: canonical URL + OpenGraph + Twitter,
 * derived from the page's own title/description. Keeps titles/descriptions
 * unique and avoids duplication across routes.
 */
export function pageMetadata({
  title,
  description,
  path,
  ogImage,
}: {
  title: string;
  description: string;
  path: string;
  ogImage?: string | null;
}): Metadata {
  const canonical = path === "/" ? "/" : path;
  const ogTitle = `${title} · ${foundation.shortName}`;
  const image = ogImage
    ? ogImage.startsWith("http")
      ? ogImage
      : new URL(ogImage, `${BACKEND_ASSET_URL}/`).toString()
    : undefined;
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
      ...(image ? { images: [{ url: image }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description,
      ...(image ? { images: [image] } : {}),
    },
  };
}

export async function pageMetadataFromCms(
  slug: string,
  fallback: { title: string; description: string; path: string },
): Promise<Metadata> {
  const seo = await getPageSeo(slug);
  return pageMetadata({
    title: seo?.title ?? fallback.title,
    description: seo?.description ?? fallback.description,
    path: fallback.path,
    ogImage: seo?.ogImage?.url,
  });
}
