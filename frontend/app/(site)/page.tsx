import type { Metadata } from "next";
import { pageMetadataFromCms } from "@/lib/seo";
import { Hero } from "@/components/sections/Hero";
import { Introduction } from "@/components/sections/Introduction";
import { MissionVision } from "@/components/sections/MissionVision";
import { Activities } from "@/components/sections/Activities";
import { ImpactStory } from "@/components/sections/ImpactStory";
import { WhySupport } from "@/components/sections/WhySupport";
import { TeamPreview } from "@/components/sections/TeamPreview";
import { DonateCta } from "@/components/sections/DonateCta";
import { FinalCta } from "@/components/sections/FinalCta";

/**
 * FAF homepage.
 *
 * Section 10 (Testimonials) is intentionally OMITTED: the live site's
 * testimonials were all Lorem ipsum placeholders (Phase 00). Per the strict
 * execution rules, we do not publish fake testimonials. The section will be
 * added once authentic, approved testimonials are supplied.
 */
export async function generateMetadata(): Promise<Metadata> {
  return pageMetadataFromCms("home", {
    title: "Faizane Auliya Foundation — Welfare & Education in Nashik",
    description:
      "Faizane Auliya Foundation uplifts families across Nashik through education, healthcare, and access to government welfare schemes.",
    path: "/",
  });
}

export default function HomePage() {
  return (
    <>
      <Hero />
      <Introduction />
      <MissionVision />
      <Activities />
      <ImpactStory />
      <WhySupport />
      <TeamPreview />
      <DonateCta />
      <FinalCta />
    </>
  );
}
