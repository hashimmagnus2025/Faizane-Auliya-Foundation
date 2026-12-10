import { ArrowRight } from "lucide-react";
import { Section } from "@/components/ui/Section";
import { Reveal } from "@/components/motion/Reveal";
import { MediaFrame } from "@/components/brand/MediaFrame";
import { StarMotif } from "@/components/brand/StarMotif";
import { foundation } from "@/content/site";

/** Section 03 — Foundation introduction, editorial 5/7 split. */
export function Introduction() {
  return (
    <Section id="about" tone="canvas" className="scroll-mt-24">
      <div className="mx-auto grid max-w-content items-center gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-14 lg:px-12">
        {/* Image cluster — cols 1–5 */}
        <div className="relative lg:col-span-5">
          <MediaFrame
            src="/images/gallery/gallery-final-02.jpeg"
            alt="Faizane Auliya Foundation team visiting families in the Nashik community"
            label="Foundation at work"
            tone="ivory"
            sizes="(max-width: 1024px) 100vw, 40vw"
            className="aspect-[4/5] w-full"
          />
          <Reveal
            className="absolute -bottom-6 -right-4 hidden w-56 rounded-lg border border-gold-200 bg-ivory p-5 shadow-md sm:block"
            y={28}
          >
            <div className="flex items-center gap-3">
              <StarMotif className="h-7 w-7 text-gold-600" />
              <div className="leading-tight">
                <p className="font-display text-h4 text-green-800">Since 2019</p>
                <p className="text-caption text-neutral-500">
                  Reg. {foundation.registrationNo}
                </p>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Copy — cols 6–12 */}
        <div className="lg:col-span-7">
          <Reveal>
            <span className="overline">Who we are</span>
            <h2 className="mt-4 text-h2">
              A Nashik foundation built on service, trust and faith.
            </h2>
          </Reveal>
          <Reveal delay={0.08}>
            <p className="mt-6 max-w-measure text-body-lg text-neutral-600">
              {foundation.name} was officially registered in{" "}
              {foundation.registeredYear} and began its welfare services in{" "}
              {foundation.servicesSince}. From Bharat Nagar, Nashik, we work
              across healthcare, education and social welfare &mdash; helping
              vulnerable families access the support and opportunities they
              deserve.
            </p>
          </Reveal>
          <Reveal delay={0.14}>
            <ul className="mt-8 grid gap-3 sm:grid-cols-3">
              {foundation.focusAreas.map((area) => (
                <li
                  key={area}
                  className="flex items-center gap-2.5 rounded-md border border-neutral-200 bg-neutral-100 px-4 py-3 text-body-sm font-medium text-green-800"
                >
                  <StarMotif className="h-4 w-4 shrink-0 text-gold-600" />
                  {area}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.2}>
            <a href="/about" className="link-underline mt-8 text-body">
              Read our full story
              <ArrowRight className="h-4 w-4" strokeWidth={2} />
            </a>
          </Reveal>
        </div>
      </div>
    </Section>
  );
}
