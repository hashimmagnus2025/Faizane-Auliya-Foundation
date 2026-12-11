import { ArrowUpRight, HandHeart } from "lucide-react";
import { Section } from "@/components/ui/Section";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { GirihTexture } from "@/components/brand/GirihTexture";
import { StarMotif } from "@/components/brand/StarMotif";
import { donation } from "@/content/site";
import { getHomePageContent } from "@/lib/content-api";

/** Section 09 — Donation CTA. Links ONLY to the verified external form. */
export async function DonateCta() {
  const home = await getHomePageContent();
  return (
    <Section id="donate" tone="inverse-deep" className="scroll-mt-24 overflow-hidden">
      <GirihTexture className="pointer-events-none absolute -right-16 top-1/2 h-96 w-96 -translate-y-1/2 text-gold-400 opacity-[0.07]" />
      <Container className="relative">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <Reveal>
              <span className="inline-flex items-center gap-2 overline-on-dark">
                <StarMotif className="h-4 w-4 text-gold-400" />
                Your support
              </span>
              <h2 className="mt-4 text-h2 !text-ivory">
                {home.donateCtaHeading}
              </h2>
            </Reveal>
            <Reveal delay={0.08}>
              <p className="mt-6 max-w-measure text-body-lg text-green-100">
                {home.donateCtaBody}
              </p>
            </Reveal>
            <Reveal delay={0.16}>
              <div className="mt-9 flex flex-wrap items-center gap-4">
                <ButtonLink
                  href={donation.externalFormUrl}
                  external
                  variant="gold"
                  size="lg"
                >
                  <HandHeart className="h-5 w-5" strokeWidth={1.75} />
                  Donate Now
                  <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
                </ButtonLink>
                <ButtonLink href="/donate" variant="onDark" size="lg">
                  Ways to give
                </ButtonLink>
              </div>
              {/* Honest disclosure — no fake payment details. */}
              {!donation.upiId && (
                <p className="mt-5 text-caption text-green-100/60">
                  UPI / QR / bank transfer details will be published here once
                  verified by the foundation.
                </p>
              )}
            </Reveal>
          </div>

          <div className="lg:col-span-6">
            <ul className="grid gap-4">
              {home.donateCtaExamples.map((t, i) => (
                <li key={t.amount}>
                  <Reveal delay={i * 0.08}>
                    <div className="flex items-center gap-5 rounded-xl border border-green-600 bg-green-700/60 p-6">
                      <span className="font-display text-h3 font-semibold text-gold-400">
                        {t.amount}
                      </span>
                      <span className="h-10 w-px bg-green-600" aria-hidden />
                      <span className="text-body-sm text-green-100">{t.note}</span>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </Section>
  );
}
