import { Section } from "@/components/ui/Section";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/motion/Reveal";
import { CountUp } from "@/components/motion/CountUp";
import { GirihTexture } from "@/components/brand/GirihTexture";
import { impactStats } from "@/content/impact";

/**
 * Section 06 — Human impact, told through verified numbers only.
 * Every figure comes from the live Causes page (see content/impact.ts);
 * nothing is invented. Numbers are presented as evidence with their source.
 */
export function ImpactStory() {
  return (
    <Section tone="inverse" className="overflow-hidden">
      <GirihTexture className="pointer-events-none absolute inset-y-0 left-0 w-1/3 text-gold-400 opacity-[0.06]" />
      <Container className="relative">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <Reveal>
              <span className="overline-on-dark">Real impact</span>
              <h2 className="mt-4 text-h2 !text-ivory">
                Measured not in promises, but in families served.
              </h2>
            </Reveal>
            <Reveal delay={0.08}>
              <p className="mt-6 max-w-measure text-body-lg text-green-100">
                Behind every figure is a student who stayed in school, a widow
                who received her monthly support, a senior who got the grant
                they were owed. These are the outcomes of our work across Nashik
                &mdash; and the reason we keep going.
              </p>
            </Reveal>
          </div>

          <div className="lg:col-span-7">
            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-green-600 bg-green-600">
              {impactStats.map((stat, i) => {
                const numeric = parseInt(stat.value, 10);
                return (
                  <Reveal key={stat.label} delay={i * 0.06} className="bg-green-700">
                    <div className="flex h-full flex-col gap-2 p-7 md:p-8">
                      <p className="font-display text-[clamp(2rem,1.3rem+2.4vw,3.5rem)] font-semibold leading-none text-gold-400">
                        <CountUp value={numeric} suffix={stat.suffix} />
                      </p>
                      <div className="h-px w-10 bg-gold-400/50" />
                      <p className="text-body-sm font-medium text-ivory">
                        {stat.label}
                      </p>
                      <p className="text-caption text-green-100/70">
                        {stat.source}
                      </p>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
