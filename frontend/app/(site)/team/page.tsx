import type { Metadata } from "next";
import { pageMetadataFromCms } from "@/lib/seo";
import { Info } from "lucide-react";
import { PageHero } from "@/components/sections/PageHero";
import { CtaBand } from "@/components/sections/CtaBand";
import { Section } from "@/components/ui/Section";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/motion/Reveal";
import { MediaFrame } from "@/components/brand/MediaFrame";
import { getTeam } from "@/lib/content-api";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadataFromCms("team", {
    title: "Our Team",
    description:
      "Meet the governing body of Faizane Auliya Foundation, Nashik — the leadership guiding the foundation's welfare work.",
    path: "/team",
  });
}

export default async function TeamPage() {
  const team = await getTeam();
  const president = team.find((m) => m.isPresident) ?? team[0];
  const members = team.filter((m) => m !== president);

  return (
    <>
      <PageHero
        overline="Our team"
        title="The people guiding our mission."
        lede="A committed governing body leads Faizane Auliya Foundation with care, accountability and a deep connection to the community it serves."
        crumbs={[{ label: "Home", href: "/" }, { label: "Our Team" }]}
      />

      {president ? (
      <>
      {/* President — featured */}
      <Section tone="canvas">
        <Container>
          <Reveal>
            <article className="grid items-center gap-8 overflow-hidden rounded-xl border border-neutral-200 bg-neutral-100 shadow-sm md:grid-cols-12">
              <div className="md:col-span-5 lg:col-span-4">
                <MediaFrame
                  src={president.photoUrl}
                  alt={`Portrait of ${president.name}, ${president.role}`}
                  label="Portrait to be supplied"
                  tone="green"
                  rounded="md"
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="aspect-[4/5] w-full"
                />
              </div>
              <div className="p-8 md:col-span-7 md:p-10 lg:col-span-8">
                <span className="overline">{president.role}</span>
                <h2 className="mt-3 text-h2 text-green-900">{president.name}</h2>
                {president.bio ? (
                  <p className="mt-5 max-w-measure text-body-lg text-neutral-600">
                    {president.bio}
                  </p>
                ) : null}
              </div>
            </article>
          </Reveal>
        </Container>
      </Section>

      {/* Governing body grid */}
      <Section tone="surface" spacing="default">
        <Container>
          <Reveal>
            <h2 className="text-h3 text-green-900">Governing body</h2>
            <p className="mt-2 max-w-measure text-body text-neutral-600">
              Our office bearers and members who steward the foundation&rsquo;s work.
            </p>
          </Reveal>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {members.map((m, i) => (
              <Reveal key={m.name} delay={i * 0.05}>
                <article className="flex h-full flex-col overflow-hidden rounded-xl border border-neutral-200 bg-ivory shadow-sm">
                  <MediaFrame
                    src={m.photoUrl}
                    alt={`Portrait of ${m.name}, ${m.role}`}
                    label="Portrait to be supplied"
                    tone={i % 2 === 0 ? "ivory" : "gold"}
                    rounded="md"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="aspect-[4/5] w-full"
                  />
                  <div className="flex flex-1 flex-col gap-1 p-6">
                    <h3 className="font-display text-h4 leading-tight text-green-900">
                      {m.name}
                    </h3>
                    <span className="text-caption font-semibold uppercase tracking-[0.1em] text-gold-700">
                      {m.role}
                    </span>
                    {m.bio ? (
                      <p className="mt-2 text-body-sm text-neutral-600">{m.bio}</p>
                    ) : null}
                  </div>
                </article>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.1}>
            <p className="mt-8 flex items-start gap-2 text-caption text-neutral-500">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" aria-hidden />
              Names, designations and portraits are sourced directly from the
              foundation&rsquo;s own records — nothing here is fabricated.
            </p>
          </Reveal>
        </Container>
      </Section>
      </>
      ) : (
      <Section tone="canvas">
        <Container>
          <p className="text-center text-body-sm text-neutral-600">No team members are currently published.</p>
        </Container>
      </Section>
      )}

      <CtaBand
        title="Stand with our team"
        body="Support the people working on the ground in Nashik every day."
        actions={[
          { label: "Donate now", href: "/donate", variant: "gold" },
          { label: "Get in touch", href: "/contact", variant: "onDark" },
        ]}
      />
    </>
  );
}
