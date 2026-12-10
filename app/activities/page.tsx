import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import {
  GraduationCap,
  HandHeart,
  Users,
  Stethoscope,
  BookOpen,
  Heart,
  ArrowUpRight,
  type LucideIcon,
} from "lucide-react";
import { PageHero } from "@/components/sections/PageHero";
import { CtaBand } from "@/components/sections/CtaBand";
import { Section } from "@/components/ui/Section";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { MediaFrame } from "@/components/brand/MediaFrame";
import { activities } from "@/content/activities";
import { schemes } from "@/content/impact";

export const metadata: Metadata = pageMetadata({
  title: "Our Activities",
  description:
    "Explore Faizane Auliya Foundation's programmes in Nashik: education, charity, women empowerment, healthcare, parent education and support for orphans.",
  path: "/activities",
});

const icons: Record<string, LucideIcon> = {
  GraduationCap,
  HandHeart,
  Users,
  Stethoscope,
  BookOpen,
  Heart,
};

// Real photographs from the foundation's own site, assigned by reasonable
// visual fit. The live site itself didn't label these per-activity, so alt
// text stays general and honest rather than over-claiming specificity.
const activityPhotos: Record<string, string> = {
  education: "/images/gallery/gallery-final-11.jpeg",
  "charity-donation": "/images/gallery/gallery-final-08.jpeg",
  "women-empowerment": "/images/gallery/gallery-final-16.jpeg",
  healthcare: "/images/gallery/gallery-final-21.jpeg",
  "parent-education": "/images/gallery/gallery-final-18.jpeg",
  "help-orphans": "/images/gallery/gallery-final-14.jpeg",
};

export default function ActivitiesPage() {
  return (
    <>
      <PageHero
        overline="How we help"
        title="Six programmes, meeting real needs."
        lede="Each initiative addresses a specific challenge in our community — from classrooms and clinics to the paperwork that unlocks government support."
        crumbs={[{ label: "Home", href: "/" }, { label: "Our Activities" }]}
      />

      {/* Alternating editorial sections per activity */}
      <Section tone="canvas" spacing="none" className="pt-16 md:pt-24">
        <Container>
          <div className="flex flex-col gap-20 md:gap-28">
            {activities.map((a, i) => {
              const Icon = icons[a.icon];
              const reversed = i % 2 === 1;
              return (
                <article
                  key={a.slug}
                  id={a.slug}
                  className="grid scroll-mt-28 items-center gap-10 lg:grid-cols-12 lg:gap-16"
                >
                  <Reveal
                    className={`lg:col-span-6 ${reversed ? "lg:order-2" : ""}`}
                  >
                    <MediaFrame
                      src={activityPhotos[a.slug]}
                      alt={`Faizane Auliya Foundation ${a.title} programme in Nashik`}
                      label={`${a.title} — programme photograph`}
                      tone={i % 3 === 0 ? "green" : i % 3 === 1 ? "ivory" : "gold"}
                      className="aspect-[3/2] w-full"
                    />
                  </Reveal>

                  <div className={`lg:col-span-6 ${reversed ? "lg:order-1" : ""}`}>
                    <Reveal>
                      <div className="flex items-center gap-4">
                        <span className="inline-flex h-12 w-12 items-center justify-center rounded-md bg-green-50 text-green-700">
                          {Icon ? <Icon className="h-6 w-6" strokeWidth={1.75} /> : null}
                        </span>
                        <span className="font-display text-h4 text-gold-600">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                      </div>
                    </Reveal>
                    <Reveal delay={0.06}>
                      <h2 className="mt-5 text-h2">{a.title}</h2>
                    </Reveal>
                    <Reveal delay={0.12}>
                      <p className="mt-4 max-w-measure text-body-lg text-neutral-600">
                        {a.description}
                      </p>
                    </Reveal>
                    <Reveal delay={0.18}>
                      <a href="/donate" className="link-underline mt-6 text-body">
                        Support this programme
                        <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
                      </a>
                    </Reveal>
                  </div>
                </article>
              );
            })}
          </div>
        </Container>
      </Section>

      {/* Government schemes — verifiable, scheme-led work */}
      <Section tone="surface">
        <Container>
          <SectionHeading
            overline="Scheme-led support"
            title="Government welfare schemes we help families access"
            intro="A large part of our work is practical guidance — helping eligible families secure the government benefits that are rightfully theirs."
          />
          <div className="mt-12 grid gap-5 md:grid-cols-2">
            {schemes.map((s, i) => (
              <Reveal key={s.name} delay={i * 0.05}>
                <div className="flex h-full items-start justify-between gap-5 rounded-xl border border-neutral-200 bg-ivory p-6">
                  <div>
                    <h3 className="font-display text-h4 text-green-900">{s.name}</h3>
                    <p className="mt-2 text-body-sm text-neutral-600">{s.detail}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-gold-50 px-3 py-1 text-caption font-semibold uppercase tracking-[0.06em] text-gold-700">
                    {s.reach}
                  </span>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal delay={0.1}>
            <p className="mt-8 max-w-measure text-caption text-neutral-500">
              Figures reflect the foundation&rsquo;s reported reach for each
              scheme. &ldquo;Disaster Relief&rdquo; is also part of our work; a
              full description will be added once confirmed by the foundation.
            </p>
          </Reveal>
        </Container>
      </Section>

      <Section tone="canvas" spacing="tight">
        <Container className="flex flex-col items-center gap-6 text-center">
          <ButtonLink href="/donate" variant="primary" size="lg">
            Support our programmes
          </ButtonLink>
        </Container>
      </Section>

      <CtaBand
        title="Every programme runs on generosity"
        body="Your support keeps children in school, clinics open, and families supported."
        actions={[
          { label: "Donate now", href: "/donate", variant: "gold" },
          { label: "Meet our team", href: "/team", variant: "onDark" },
        ]}
      />
    </>
  );
}
