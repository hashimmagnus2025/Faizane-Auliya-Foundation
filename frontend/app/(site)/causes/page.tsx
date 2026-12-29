import type { Metadata } from "next";
import { pageMetadataFromCms } from "@/lib/seo";
import { Info } from "lucide-react";
import { PageHero } from "@/components/sections/PageHero";
import { CtaBand } from "@/components/sections/CtaBand";
import { Section } from "@/components/ui/Section";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/motion/Reveal";
import { MediaFrame } from "@/components/brand/MediaFrame";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { getSchemes } from "@/lib/content-api";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadataFromCms("causes", {
    title: "Our Causes",
    description:
      "The causes Faizane Auliya Foundation champions in Nashik — government welfare schemes and in-house programmes that put real support in the hands of families who need it.",
    path: "/causes",
  });
}

export default async function CausesPage() {
  const schemes = await getSchemes();

  return (
    <>
      <PageHero
        overline="What we stand for"
        title="Causes that put support where it's needed."
        lede="Every cause below is a verified government scheme or foundation programme — each with a defined benefit and a traceable number of families reached."
        crumbs={[{ label: "Home", href: "/" }, { label: "Our Causes" }]}
      />

      <Section tone="canvas">
        <Container>
          {schemes.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {schemes.map((s, i) => (
                <Reveal key={s.slug} delay={i * 0.05}>
                  <article className="faf-card-hover flex h-full flex-col overflow-hidden rounded-xl border border-neutral-200 bg-ivory shadow-sm hover:border-gold-200">
                    <MediaFrame
                      src={s.imageUrl}
                      alt={`${s.title} — Faizane Auliya Foundation`}
                      label={`${s.title} — photograph`}
                      tone={i % 3 === 0 ? "green" : i % 3 === 1 ? "ivory" : "gold"}
                      rounded="md"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="aspect-[3/2] w-full"
                    />
                    <div className="flex flex-1 flex-col gap-3 p-6">
                      <div className="flex flex-col gap-2">
                        <h3 className="font-display text-h4 leading-snug text-green-900">{s.title}</h3>
                        {s.reach ? (
                          <span className="inline-flex w-fit items-center rounded-full bg-gold-50 px-3 py-1 text-caption font-semibold uppercase tracking-[0.06em] text-gold-700">
                            {s.reach}
                          </span>
                        ) : null}
                      </div>
                      <p className="flex-1 text-body-sm text-neutral-600">{s.description}</p>
                      {s.benefits.length > 0 ? (
                        <ul className="mt-1 flex flex-col gap-1.5 border-t border-neutral-100 pt-3">
                          {s.benefits.map((b, bi) => (
                            <li key={bi} className="flex items-start gap-2 text-caption text-neutral-600">
                              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-gold-500" aria-hidden />
                              {b}
                            </li>
                          ))}
                        </ul>
                      ) : null}
                      <ButtonLink href="/donate" variant="outline" size="sm" className="mt-2 self-start">
                        Support this cause
                      </ButtonLink>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          ) : (
            <Reveal>
              <EmptyState
                title="Causes are being updated"
                body="Our causes are being refreshed. Please check back shortly or contact us for the latest scheme information."
              >
                <ButtonLink href="/contact" variant="outline" className="mt-2">
                  Contact us
                </ButtonLink>
              </EmptyState>
            </Reveal>
          )}

          <Reveal delay={0.1}>
            <p className="mt-10 flex items-start gap-2 text-caption text-neutral-500">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" aria-hidden />
              Figures reflect the foundation&rsquo;s reported reach for each cause — nothing here is fabricated.
            </p>
          </Reveal>
        </Container>
      </Section>

      <CtaBand
        title="Every cause runs on generosity"
        body="Your support keeps these schemes reaching the families who are entitled to them."
        actions={[
          { label: "Donate now", href: "/donate", variant: "gold" },
          { label: "See our activities", href: "/activities", variant: "onDark" },
        ]}
      />
    </>
  );
}
