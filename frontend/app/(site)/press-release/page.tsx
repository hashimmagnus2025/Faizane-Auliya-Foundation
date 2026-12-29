import type { Metadata } from "next";
import { pageMetadataFromCms } from "@/lib/seo";
import { Calendar, Newspaper } from "lucide-react";
import { PageHero } from "@/components/sections/PageHero";
import { CtaBand } from "@/components/sections/CtaBand";
import { Section } from "@/components/ui/Section";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/motion/Reveal";
import { MediaFrame } from "@/components/brand/MediaFrame";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { getPressReleases } from "@/lib/content-api";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadataFromCms("press-release", {
    title: "Press Release",
    description:
      "News and press releases from Faizane Auliya Foundation, Nashik — updates on our community centres, partnerships and welfare initiatives.",
    path: "/press-release",
  });
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
}

export default async function PressReleasePage() {
  const releases = await getPressReleases();
  const [featured, ...rest] = releases;

  return (
    <>
      <PageHero
        overline="News & updates"
        title="Press releases from the foundation."
        lede="Announcements on our community centres, partnerships and welfare initiatives across Nashik — published directly by the foundation."
        crumbs={[{ label: "Home", href: "/" }, { label: "Press Release" }]}
      />

      <Section tone="canvas">
        <Container>
          {releases.length === 0 ? (
            <Reveal>
              <EmptyState
                icon={<Newspaper className="h-7 w-7" strokeWidth={1.75} />}
                title="No press releases yet"
                body="Foundation announcements will appear here as they are published."
              >
                <ButtonLink href="/contact" variant="outline" className="mt-2">
                  Contact us
                </ButtonLink>
              </EmptyState>
            </Reveal>
          ) : (
            <div className="flex flex-col gap-16">
              {featured ? (
                <Reveal>
                  <article className="faf-card-hover grid items-center gap-8 overflow-hidden rounded-xl border border-neutral-200 bg-neutral-100 shadow-sm hover:border-gold-200 md:grid-cols-12">
                    <div className="md:col-span-5 lg:col-span-6">
                      <MediaFrame
                        src={featured.imageUrl}
                        alt={featured.title}
                        label="Press photograph"
                        tone="green"
                        rounded="md"
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="aspect-[4/3] w-full"
                      />
                    </div>
                    <div className="p-8 md:col-span-7 md:p-10 lg:col-span-6">
                      <span className="inline-flex items-center gap-2 text-caption font-semibold uppercase tracking-[0.1em] text-gold-700">
                        <Calendar className="h-3.5 w-3.5" aria-hidden />
                        {formatDate(featured.date)}
                      </span>
                      <h2 className="mt-3 text-h2 text-green-900">{featured.title}</h2>
                      <p className="mt-5 max-w-measure text-body-lg text-neutral-600">{featured.excerpt}</p>
                    </div>
                  </article>
                </Reveal>
              ) : null}

              {rest.length > 0 ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {rest.map((p, i) => (
                    <Reveal key={p.slug} delay={i * 0.05}>
                      <article className="faf-card-hover flex h-full flex-col overflow-hidden rounded-xl border border-neutral-200 bg-ivory shadow-sm hover:border-gold-200">
                        <MediaFrame
                          src={p.imageUrl}
                          alt={p.title}
                          label="Press photograph"
                          tone={i % 3 === 0 ? "green" : i % 3 === 1 ? "ivory" : "gold"}
                          rounded="md"
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="aspect-[3/2] w-full"
                        />
                        <div className="flex flex-1 flex-col gap-2 p-6">
                          <span className="inline-flex items-center gap-2 text-caption font-semibold uppercase tracking-[0.08em] text-gold-700">
                            <Calendar className="h-3.5 w-3.5" aria-hidden />
                            {formatDate(p.date)}
                          </span>
                          <h3 className="font-display text-h4 leading-tight text-green-900">{p.title}</h3>
                          <p className="mt-1 flex-1 text-body-sm text-neutral-600">{p.excerpt}</p>
                        </div>
                      </article>
                    </Reveal>
                  ))}
                </div>
              ) : null}
            </div>
          )}
        </Container>
      </Section>

      <CtaBand
        title="Stay close to our work"
        body="Follow our announcements and see where your support makes a difference next."
        actions={[
          { label: "Donate now", href: "/donate", variant: "gold" },
          { label: "Contact us", href: "/contact", variant: "onDark" },
        ]}
      />
    </>
  );
}
