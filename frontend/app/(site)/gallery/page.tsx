import type { Metadata } from "next";
import { pageMetadataFromCms } from "@/lib/seo";
import { Camera } from "lucide-react";
import { PageHero } from "@/components/sections/PageHero";
import { CtaBand } from "@/components/sections/CtaBand";
import { Section } from "@/components/ui/Section";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/motion/Reveal";
import { GalleryGrid } from "@/components/sections/GalleryGrid";
import { getGalleryItems } from "@/lib/content-api";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadataFromCms("gallery", {
    title: "Gallery",
    description:
      "Photographs from Faizane Auliya Foundation's welfare activities across Nashik.",
    path: "/gallery",
  });
}

export default async function GalleryPage() {
  const galleryItems = await getGalleryItems();
  const hasRealPhotos = galleryItems.some((i) => i.src);

  return (
    <>
      <PageHero
        overline="In pictures"
        title="Moments from our work."
        lede="A glimpse of Faizane Auliya Foundation's activities and the community we serve in Nashik."
        crumbs={[{ label: "Home", href: "/" }, { label: "Gallery" }]}
      />

      <Section tone="canvas">
        <Container>
          {galleryItems.length === 0 ? (
            <Reveal>
              <div className="mb-10 rounded-lg border border-neutral-200 bg-neutral-100 px-5 py-4 text-body-sm text-neutral-600">
                No photographs are currently published.
              </div>
            </Reveal>
          ) : !hasRealPhotos ? (
            <Reveal>
              <div className="mb-10 flex items-start gap-3 rounded-lg border border-gold-200 bg-gold-50/60 px-5 py-4 text-body-sm text-neutral-700">
                <Camera className="mt-0.5 h-5 w-5 shrink-0 text-gold-600" aria-hidden />
                <p>
                  The gallery layout and lightbox are ready. The tiles below are
                  placeholders — the foundation&rsquo;s authentic photographs
                  will appear here once supplied. No images are fabricated.
                </p>
              </div>
            </Reveal>
          ) : null}

          <GalleryGrid items={galleryItems} />
        </Container>
      </Section>

      <CtaBand
        title="Help us create more moments like these"
        body="Your support turns into real days changed for families in Nashik."
        actions={[
          { label: "Donate now", href: "/donate", variant: "gold" },
          { label: "Our activities", href: "/activities", variant: "onDark" },
        ]}
      />
    </>
  );
}
