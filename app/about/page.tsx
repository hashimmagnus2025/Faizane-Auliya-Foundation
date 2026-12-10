import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { HeartHandshake, Stethoscope, GraduationCap, Users, Shield, Sparkles } from "lucide-react";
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

export const metadata: Metadata = pageMetadata({
  title: "About Us",
  description:
    "Faizane Auliya Foundation is a registered charitable organization in Nashik, serving vulnerable communities through education, healthcare and social welfare since 2020.",
  path: "/about",
});

// Focus areas are verified; icons are illustrative only.
const focus = [
  { icon: GraduationCap, title: "Education", body: "Keeping children in school and raising awareness in underserved areas." },
  { icon: Stethoscope, title: "Healthcare", body: "Medical aid, awareness and accessible care for the community." },
  { icon: HeartHandshake, title: "Social welfare", body: "Connecting families to the support and resources they are entitled to." },
];

// Each value is grounded in the foundation's stated vision/mission — not invented claims.
const values = [
  { icon: Shield, title: "Dignity first", body: "Every person we assist is treated with respect, never as a statistic." },
  { icon: Users, title: "Rooted in community", body: "Run locally in Bharat Nagar, Nashik, by people who live here." },
  { icon: Sparkles, title: "Service through faith", body: "Compassion and responsibility guide all of our welfare work." },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        overline="About the foundation"
        title="Service, education and dignity — rooted in Nashik."
        lede="Faizane Auliya Foundation works alongside vulnerable families, helping them access education, healthcare, and the welfare support they deserve."
        crumbs={[{ label: "Home", href: "/" }, { label: "About Us" }]}
      />

      {/* Our story — editorial split */}
      <Section tone="canvas">
        <Container>
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <div className="relative">
                <MediaFrame
                  alt="Faizane Auliya Foundation welfare work in Nashik"
                  label="Foundation photograph — community welfare in Nashik"
                  tone="green"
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
                      {foundation.name.charAt(0)}
                    </span>
                    aizane Auliya Foundation was officially registered in{" "}
                    {foundation.registeredYear} and began its welfare services in{" "}
                    {foundation.servicesSince}. From our base in Bharat Nagar,
                    Nashik, we focus on the needs closest to home.
                  </p>
                </Reveal>
                <Reveal delay={0.08}>
                  <p>{foundation.description}</p>
                </Reveal>
                <Reveal delay={0.14}>
                  <p>
                    Much of our work is practical: helping families navigate and
                    access the government welfare schemes they are eligible for,
                    supporting students, and standing beside those who are often
                    overlooked.
                  </p>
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
            {focus.map((f, i) => (
              <Reveal key={f.title} delay={i * 0.08}>
                <div className="flex h-full flex-col gap-4 rounded-xl border border-neutral-200 bg-neutral-100 p-8">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-md bg-green-700 text-gold-400">
                    <f.icon className="h-6 w-6" strokeWidth={1.75} />
                  </span>
                  <h3 className="font-display text-h4 text-green-900">{f.title}</h3>
                  <p className="text-body-sm text-neutral-600">{f.body}</p>
                </div>
              </Reveal>
            ))}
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
            {values.map((v, i) => (
              <Reveal key={v.title} delay={i * 0.08} className="bg-green-700">
                <div className="flex h-full flex-col gap-4 p-8">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-md bg-green-600 text-gold-400">
                    <v.icon className="h-6 w-6" strokeWidth={1.75} />
                  </span>
                  <h3 className="font-display text-h4 !text-ivory">{v.title}</h3>
                  <p className="text-body-sm text-green-100">{v.body}</p>
                </div>
              </Reveal>
            ))}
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
