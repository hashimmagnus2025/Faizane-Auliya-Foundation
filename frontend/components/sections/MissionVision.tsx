import { Eye, Target } from "lucide-react";
import { Section } from "@/components/ui/Section";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/motion/Reveal";
import { StarMotif } from "@/components/brand/StarMotif";
import { GirihTexture } from "@/components/brand/GirihTexture";
import { getMissionVisionContent } from "@/lib/content-api";

/** Section 04 — Mission & Vision, distinguished as an ivory card + green card. */
export async function MissionVision() {
  const { mission, vision } = await getMissionVisionContent();
  return (
    <Section tone="surface" className="overflow-hidden">
      <Container>
        <Reveal className="mx-auto mb-14 flex max-w-2xl flex-col items-center gap-4 text-center">
          <span className="overline">What drives us</span>
          <h2 className="text-h2">Our mission &amp; vision</h2>
          <StarMotif className="h-6 w-6 text-gold-500" />
        </Reveal>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Mission — ivory card */}
          <Reveal>
            <article className="h-full rounded-xl border border-neutral-200 bg-ivory p-8 shadow-sm md:p-10">
              <div className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-md bg-green-50 text-green-700">
                <Target className="h-6 w-6" strokeWidth={1.75} />
              </div>
              <h3 className="text-h3 text-green-900">Our Mission</h3>
              <p className="mt-4 text-body-lg text-neutral-600">
                {mission}
              </p>
            </article>
          </Reveal>

          {/* Vision — green chapter card */}
          <Reveal delay={0.08}>
            <article className="relative h-full overflow-hidden rounded-xl bg-green-700 p-8 text-ivory shadow-md md:p-10">
              <GirihTexture className="pointer-events-none absolute -right-10 -top-10 h-56 w-56 text-gold-400 opacity-[0.1]" />
              <div className="relative">
                <div className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-md bg-green-600 text-gold-400">
                  <Eye className="h-6 w-6" strokeWidth={1.75} />
                </div>
                <h3 className="text-h3 !text-ivory">Our Vision</h3>
                <p className="mt-4 text-body-lg text-green-100">
                  {vision}
                </p>
              </div>
            </article>
          </Reveal>
        </div>
      </Container>
    </Section>
  );
}
