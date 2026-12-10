import { ArrowRight, User } from "lucide-react";
import { Section } from "@/components/ui/Section";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { MediaFrame } from "@/components/brand/MediaFrame";
import { StarMotif } from "@/components/brand/StarMotif";
import { team } from "@/content/team";

/**
 * Section 08 — Leadership preview. Shows real names/designations from the
 * audit. Portraits are honest placeholders until real photos are supplied;
 * no fabricated portraits. President (with the only real bio) is featured.
 */
export function TeamPreview() {
  const [president, ...rest] = team;
  const preview = rest.slice(0, 3); // show President + 3 others on home

  return (
    <Section tone="surface">
      <Container>
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            overline="Our team"
            title="The people behind the foundation"
            intro="A dedicated governing body guiding every initiative with care and accountability."
          />
          <Reveal delay={0.1} className="shrink-0">
            <ButtonLink href="/team" variant="outline">
              View our team
              <ArrowRight className="h-4 w-4" strokeWidth={2} />
            </ButtonLink>
          </Reveal>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-12">
          {/* Featured: President */}
          <Reveal className="lg:col-span-5">
            <article className="flex h-full flex-col overflow-hidden rounded-xl border border-neutral-200 bg-ivory shadow-sm sm:flex-row lg:flex-col">
              <MediaFrame
                alt={`Portrait of ${president.name}, ${president.role}`}
                label="Portrait to be supplied"
                tone="green"
                rounded="md"
                className="aspect-[4/5] w-full sm:w-2/5 lg:aspect-[16/11] lg:w-full"
              />
              <div className="flex flex-1 flex-col justify-center gap-2 p-7">
                <span className="overline">{president.role}</span>
                <h3 className="font-display text-h3 text-green-900">
                  {president.name}
                </h3>
                {president.bio ? (
                  <p className="mt-1 text-body-sm text-neutral-600">
                    {president.bio}
                  </p>
                ) : null}
              </div>
            </article>
          </Reveal>

          {/* Other members */}
          <div className="grid gap-6 sm:grid-cols-3 lg:col-span-7">
            {preview.map((m, i) => (
              <Reveal key={m.name} delay={i * 0.06}>
                <article className="flex h-full flex-col overflow-hidden rounded-xl border border-neutral-200 bg-ivory shadow-sm">
                  <MediaFrame
                    alt={`Portrait of ${m.name}, ${m.role}`}
                    label="Portrait to be supplied"
                    tone="ivory"
                    rounded="md"
                    className="aspect-[4/5] w-full"
                  />
                  <div className="flex flex-1 flex-col gap-1 p-5">
                    <h3 className="font-display text-h4 leading-tight text-green-900">
                      {m.name}
                    </h3>
                    <span className="text-caption font-semibold uppercase tracking-[0.1em] text-gold-700">
                      {m.role}
                    </span>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>

        <Reveal delay={0.1}>
          <p className="mt-8 flex items-center gap-2 text-caption text-neutral-500">
            <StarMotif className="h-4 w-4 text-gold-500" />
            <span className="inline-flex items-center gap-1">
              <User className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
              Member portraits will be added once the foundation supplies them.
            </span>
          </p>
        </Reveal>
      </Container>
    </Section>
  );
}
