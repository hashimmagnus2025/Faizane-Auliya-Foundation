import {
  GraduationCap,
  HandHeart,
  Users,
  Stethoscope,
  BookOpen,
  Heart,
  ArrowRight,
  ArrowUpRight,
  type LucideIcon,
} from "lucide-react";
import { Section } from "@/components/ui/Section";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { MediaFrame } from "@/components/brand/MediaFrame";
import { getActivities, getHomePageContent } from "@/lib/content-api";

const icons: Record<string, LucideIcon> = {
  GraduationCap,
  HandHeart,
  Users,
  Stethoscope,
  BookOpen,
  Heart,
};

/**
 * Section 05 — Activities. Deliberately NOT a uniform grid:
 * the first programme is a featured media card; the rest are an editorial
 * list of rows with hover affordance. The featured card's image is a
 * homepage-specific choice (Page("home").sections.featuredActivityImage) —
 * intentionally different from that same activity's own photo on the full
 * /activities page, exactly matching the pre-CMS hardcoded behavior.
 */
export async function Activities() {
  const [activities, home] = await Promise.all([getActivities(), getHomePageContent()]);
  if (activities.length === 0) {
    return (
      <Section id="activities" tone="canvas" className="scroll-mt-24">
        <Container>
          <SectionHeading overline="How we help" title="Our activities" intro="No activities are currently published." />
        </Container>
      </Section>
    );
  }
  const [featured, ...rest] = activities;
  const FeaturedIcon = icons[featured.icon];

  return (
    <Section id="activities" tone="canvas" className="scroll-mt-24">
      <Container>
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            overline="How we help"
            title="Our activities"
            intro={`${activities.length === 6 ? "Six" : activities.length} focused programmes, each meeting a real need in our community — from the classroom to the clinic.`}
          />
          <Reveal delay={0.1} className="shrink-0">
            <ButtonLink href="/activities" variant="outline">
              Explore all activities
              <ArrowRight className="h-4 w-4" strokeWidth={2} />
            </ButtonLink>
          </Reveal>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-12">
          {/* Featured programme */}
          <Reveal className="lg:col-span-5">
            <a
              href={`/activities#${featured.slug}`}
              className="group flex h-full flex-col overflow-hidden rounded-xl border border-neutral-200 bg-neutral-100 shadow-sm transition-all duration-base hover:border-gold-200 hover:shadow-md"
            >
              <MediaFrame
                src={home.featuredActivityImageUrl}
                alt={`Children in a Faizane Auliya Foundation ${featured.title.toLowerCase()} session`}
                label={`${featured.title} — programme photograph`}
                tone="green"
                rounded="md"
                className="aspect-[3/2] w-full"
              />
              <div className="flex flex-1 flex-col p-7">
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-md bg-green-50 text-green-700">
                  {FeaturedIcon ? (
                    <FeaturedIcon className="h-5 w-5" strokeWidth={1.75} />
                  ) : null}
                </div>
                <h3 className="flex items-center gap-2 text-h3 text-green-900">
                  {featured.title}
                  <ArrowUpRight className="h-5 w-5 text-gold-600 opacity-0 transition-opacity duration-base group-hover:opacity-100" strokeWidth={2} />
                </h3>
                <p className="mt-3 text-body text-neutral-600">
                  {featured.description}
                </p>
              </div>
            </a>
          </Reveal>

          {/* The remaining five as editorial rows */}
          <div className="lg:col-span-7">
            <ul className="grid h-full grid-rows-5 divide-y divide-neutral-200 overflow-hidden rounded-xl border border-neutral-200 bg-ivory shadow-sm">
              {rest.map((a, i) => {
                const Icon = icons[a.icon];
                return (
                  <li key={a.slug}>
                    <Reveal delay={i * 0.05}>
                      <a
                        href={`/activities#${a.slug}`}
                        className="group flex items-center gap-5 p-5 transition-colors duration-base hover:bg-neutral-100 md:px-7"
                      >
                        <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-md border border-neutral-200 bg-ivory text-green-700 transition-colors group-hover:border-gold-300 group-hover:text-gold-700">
                          {Icon ? <Icon className="h-5 w-5" strokeWidth={1.75} /> : null}
                        </span>
                        <div className="min-w-0 flex-1">
                          <h3 className="font-display text-h4 text-green-900">
                            {a.title}
                          </h3>
                          <p className="mt-1 line-clamp-2 text-body-sm text-neutral-600">
                            {a.description}
                          </p>
                        </div>
                        <ArrowUpRight
                          className="h-5 w-5 shrink-0 text-neutral-400 transition-all duration-base group-hover:translate-x-0.5 group-hover:text-gold-600"
                          strokeWidth={2}
                        />
                      </a>
                    </Reveal>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </Container>
    </Section>
  );
}
