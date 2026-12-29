import type { Metadata } from "next";
import { pageMetadataFromCms } from "@/lib/seo";
import { HeartHandshake, Stethoscope, GraduationCap, Users, Shield, Sparkles, type LucideIcon } from "lucide-react";
import { PageHero } from "@/components/sections/PageHero";
import { CtaBand } from "@/components/sections/CtaBand";
import { Section } from "@/components/ui/Section";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";
import { MediaFrame } from "@/components/brand/MediaFrame";
import { StarMotif } from "@/components/brand/StarMotif";
import { GirihTexture } from "@/components/brand/GirihTexture";
import { MissionVision } from "@/components/sections/MissionVision";
import { foundation } from "@/content/site";
import { getAboutPageContent } from "@/lib/content-api";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadataFromCms("about", {
    title: "About Us",
    description:
      "Faizane Auliya Foundation is a registered charitable organization in Nashik, serving vulnerable communities through education, healthcare and social welfare since 2020.",
    path: "/about",
  });
}

const iconMap: Record<string, LucideIcon> = {
  GraduationCap,
  Stethoscope,
  HeartHandshake,
  Shield,
  Users,
  Sparkles,
};

export default async function AboutPage() {
  const about = await getAboutPageContent();
  const focus = about.focusAreas;
  const values = about.values;
  return (
    <>
      <PageHero
        overline={about.heroOverline}
        title={about.heroTitle}
        lede={about.heroLede}
        crumbs={[{ label: "Home", href: "/" }, { label: "About Us" }]}
      />

      {/* Our story — editorial split */}
      <Section tone="canvas">
        <Container>
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <div className="relative">
                <MediaFrame
                  src={about.storyImageUrl}
                  alt="Faizane Auliya Foundation welfare work in Nashik"
                  label="Foundation photograph — community welfare in Nashik"
                  tone="green"
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="aspect-[4/5] w-full"
                />
                <Reveal
                  className="absolute -bottom-6 -right-4 hidden w-60 rounded-lg border border-gold-200 bg-ivory p-5 shadow-md sm:block"
                  y={28}
                >
                  <div className="flex items-center gap-3">
                    <StarMotif className="h-8 w-8 text-gold-600" />
                    <div className="leading-tight">
                      <p className="font-display text-h4 text-green-800">
                        Registered {foundation.registeredYear}
                      </p>
                      <p className="text-caption text-neutral-500">
                        Reg. {foundation.registrationNo}
                      </p>
                    </div>
                  </div>
                </Reveal>
              </div>
            </div>

            <div className="lg:col-span-7">
              <SectionHeading overline="Our story" title="Built to uplift, one family at a time" />
              <div className="mt-6 flex max-w-measure flex-col gap-5 text-body-lg text-neutral-600">
                <Reveal>
                  <p>
                    <span className="float-left mr-3 mt-1 font-display text-[3.25rem] font-semibold leading-[0.8] text-gold-600">
                      {about.storyParagraphs[0]?.charAt(0)}
                    </span>
                    {about.storyParagraphs[0]?.slice(1)}
                  </p>
                </Reveal>
                <Reveal delay={0.08}>
                  <p>{about.storyParagraphs[1]}</p>
                </Reveal>
                <Reveal delay={0.14}>
                  <p>{about.storyParagraphs[2]}</p>
                </Reveal>
              </div>
            </div>
          </div>
        </Container>
      </Section>

      {/* Mission & Vision — reused from the approved homepage system */}
      <MissionVision />

      {/* Focus areas */}
      <Section tone="canvas">
        <Container>
          <SectionHeading
            align="center"
            className="mx-auto"
            overline="Where we focus"
            title="Three areas, one purpose"
            intro="Our welfare work concentrates where it can do the most good for Nashik's families."
          />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {focus.map((f, i) => {
              const Icon = iconMap[f.icon];
              return (
              <Reveal key={f.title} delay={i * 0.08}>
                <div className="flex h-full flex-col gap-4 rounded-xl border border-neutral-200 bg-neutral-100 p-8">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-md bg-green-700 text-gold-400">
                    {Icon ? <Icon className="h-6 w-6" strokeWidth={1.75} /> : null}
                  </span>
                  <h3 className="font-display text-h4 text-green-900">{f.title}</h3>
                  <p className="text-body-sm text-neutral-600">{f.body}</p>
                </div>
              </Reveal>
              );
            })}
          </div>
        </Container>
      </Section>

      {/* Values — green chapter */}
      <Section tone="inverse" className="overflow-hidden">
        <GirihTexture className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 text-gold-400 opacity-[0.06]" />
        <Container className="relative">
          <SectionHeading
            onDark
            overline="What we stand for"
            title="The values behind our work"
          />
          <div className="mt-12 grid gap-px overflow-hidden rounded-xl border border-green-600 bg-green-600 md:grid-cols-3">
            {values.map((v, i) => {
              const Icon = iconMap[v.icon];
              return (
              <Reveal key={v.title} delay={i * 0.08} className="bg-green-700">
                <div className="flex h-full flex-col gap-4 p-8">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-md bg-green-600 text-gold-400">
                    {Icon ? <Icon className="h-6 w-6" strokeWidth={1.75} /> : null}
                  </span>
                  <h3 className="font-display text-h4 !text-ivory">{v.title}</h3>
                  <p className="text-body-sm text-green-100">{v.body}</p>
                </div>
              </Reveal>
              );
            })}
          </div>
        </Container>
      </Section>

      <CtaBand
        title="See the work in action"
        body="Explore our six programmes, or reach out to learn how you can help."
        actions={[
          { label: "Our activities", href: "/activities", variant: "gold" },
          { label: "Contact us", href: "/contact", variant: "onDark" },
        ]}
      />
    </>
  );
}
