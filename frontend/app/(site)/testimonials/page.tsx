import type { Metadata } from "next";
import Image from "next/image";
import { pageMetadataFromCms } from "@/lib/seo";
import { MessageSquareQuote, Quote } from "lucide-react";
import { PageHero } from "@/components/sections/PageHero";
import { CtaBand } from "@/components/sections/CtaBand";
import { Section } from "@/components/ui/Section";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/motion/Reveal";
import { EmptyState } from "@/components/ui/EmptyState";
import { ButtonLink } from "@/components/ui/Button";
import { getTestimonials, getImpactStats } from "@/lib/content-api";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadataFromCms("testimonials", {
    title: "Testimonials",
    description:
      "Stories and impact from Faizane Auliya Foundation's work in Nashik. Authentic testimonials will be published here as they are collected.",
    path: "/testimonials",
  });
}

export default async function TestimonialsPage() {
  const testimonials = await getTestimonials();
  const cmsImpactStats = await getImpactStats();
  const hasTestimonials = testimonials.length > 0;

  return (
    <>
      <PageHero
        overline="Voices & impact"
        title="Real stories, told honestly."
        lede="We're collecting authentic testimonials from the families and students we work with. Until they're ready, here is the verified impact behind our work."
        crumbs={[{ label: "Home", href: "/" }, { label: "Testimonials" }]}
      />

      <Section tone="canvas">
        <Container>
          {hasTestimonials ? (
            <div className="grid gap-6 md:grid-cols-2">
              {testimonials.map((t, i) => (
                <Reveal key={`${t.name}-${i}`} delay={i * 0.06}>
                  <div className="faf-card-hover flex h-full flex-col gap-4 rounded-xl border border-neutral-200 bg-ivory p-7 hover:border-gold-200">
                    <Quote className="h-6 w-6 text-gold-500" strokeWidth={1.5} />
                    <p className="flex-1 text-body text-neutral-700">&ldquo;{t.quote}&rdquo;</p>
                    <div className="flex items-center gap-3">
                      {t.photoUrl ? (
                        <Image src={t.photoUrl} alt={t.name} width={40} height={40} className="rounded-full object-cover" />
                      ) : null}
                      <div>
                        <p className="font-medium text-charcoal">{t.name}</p>
                        {t.role ? <p className="text-caption text-neutral-500">{t.role}</p> : null}
                      </div>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          ) : (
            <Reveal>
              <EmptyState
                icon={<MessageSquareQuote className="h-7 w-7" strokeWidth={1.75} />}
                title="Authentic testimonials coming soon"
                body="We only publish real, approved testimonials from the people we serve — never placeholder or fabricated quotes. This page will fill with genuine voices as we gather consent to share them."
              >
                <ButtonLink href="/contact" variant="outline" className="mt-2">
                  Share your story with us
                </ButtonLink>
              </EmptyState>
            </Reveal>
          )}
        </Container>
      </Section>

      {/* Verified impact in place of invented quotes */}
      <Section tone="surface">
        <Container>
          <Reveal className="mx-auto mb-10 max-w-2xl text-center">
            <span className="overline">The proof is in the work</span>
            <h2 className="mt-3 text-h2">Impact we can stand behind</h2>
            <p className="mt-4 text-body-lg text-neutral-600">
              Every figure below is drawn directly from the foundation&rsquo;s
              reported programme outcomes.
            </p>
          </Reveal>
          <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
            {cmsImpactStats.length > 0
              ? cmsImpactStats.map((s, i) => (
                  <Reveal key={`${s.label}-${i}`} delay={i * 0.06}>
                    <div className="faf-card-hover flex h-full flex-col gap-2 rounded-xl border border-neutral-200 bg-ivory p-6 text-center hover:border-gold-200">
                      <p className="font-display text-h2 text-green-800">{s.value}</p>
                      <p className="text-body-sm font-medium text-charcoal">{s.label}</p>
                    </div>
                  </Reveal>
                ))
              : <p className="col-span-full text-center text-body-sm text-neutral-500">No verified impact figures are currently published.</p>}
          </div>
        </Container>
      </Section>

      <CtaBand
        title="Be part of the next story"
        body="Your support writes the next chapter for a family in Nashik."
        actions={[
          { label: "Donate now", href: "/donate", variant: "gold" },
          { label: "Contact us", href: "/contact", variant: "onDark" },
        ]}
      />
    </>
  );
}
