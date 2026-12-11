import { ArrowRight, Compass } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { MediaFrame } from "@/components/brand/MediaFrame";
import { StarMotif } from "@/components/brand/StarMotif";
import { GirihTexture } from "@/components/brand/GirihTexture";
import { getHomePageContent } from "@/lib/content-api";

/**
 * Cinematic hero — editorial asymmetric split.
 * Entrance is pure CSS (`.hero-rise` / `.hero-media-in`), so this stays a
 * Server Component: no client JS, no hydration mismatch, no-JS safe, and the
 * reduced-motion guard neutralises the motion. Stagger via inline delay.
 *
 * The line structure and highlighted phrase are CMS-editable while retaining
 * the existing typography and gold accent.
 */
export async function Hero() {
  const home = await getHomePageContent();

  return (
    <section className="relative overflow-hidden bg-ivory">
      <GirihTexture className="pointer-events-none absolute -left-20 -top-20 h-80 w-80 text-green-700 opacity-[0.05]" />

      <div className="mx-auto grid max-w-wide items-center gap-10 px-5 pb-16 pt-12 sm:px-8 lg:grid-cols-12 lg:gap-8 lg:px-12 lg:pb-24 lg:pt-20 2xl:px-16">
        {/* Copy — cols 1–6 */}
        <div className="lg:col-span-6 xl:col-span-5">
          <div className="hero-rise mb-6 inline-flex items-center gap-2.5 rounded-full border border-gold-300 bg-gold-50 px-4 py-1.5">
            <StarMotif className="h-4 w-4 text-gold-600" />
            <span className="text-caption font-semibold uppercase tracking-[0.14em] text-gold-700">
              {home.heroOverline}
            </span>
          </div>

          <h1 className="font-display text-display text-green-900">
            <span className="hero-rise block" style={{ animationDelay: "0.05s" }}>
              {home.heroHeadingLine1}
            </span>
            <span className="hero-rise block" style={{ animationDelay: "0.12s" }}>
              {home.heroHeadingPrefix} <span className="text-gold-600">{home.heroHeadingHighlight}</span>
            </span>
            <span className="hero-rise block" style={{ animationDelay: "0.19s" }}>
              {home.heroHeadingLine3}
            </span>
          </h1>

          <p
            className="hero-rise mt-6 max-w-xl text-body-lg text-neutral-600"
            style={{ animationDelay: "0.28s" }}
          >
            {home.heroDescription}
          </p>

          <div
            className="hero-rise mt-9 flex flex-wrap items-center gap-4"
            style={{ animationDelay: "0.36s" }}
          >
            <ButtonLink href="/donate" variant="primary" size="lg">
              Support Our Mission
              <ArrowRight className="h-5 w-5" strokeWidth={2} />
            </ButtonLink>
            <ButtonLink href="/activities" variant="outline" size="lg">
              <Compass className="h-5 w-5" strokeWidth={1.75} />
              Explore Our Work
            </ButtonLink>
          </div>

          <div
            className="hero-rise mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-neutral-200 pt-6 text-caption text-neutral-500"
            style={{ animationDelay: "0.44s" }}
          >
            {home.heroStats.map((stat, i) => (
              <span key={stat.label} className="contents">
                {i > 0 ? (
                  <span className="hidden h-4 w-px bg-neutral-300 sm:block" aria-hidden />
                ) : null}
                <span>
                  {stat.value ? (
                    <>
                      <span className="font-display text-h4 text-green-800">{stat.value}</span>{" "}
                    </>
                  ) : null}
                  {stat.label}
                </span>
              </span>
            ))}
          </div>
        </div>

        {/* Image — cols 7–12, bleeds right */}
        <div className="hero-media-in relative lg:col-span-6 xl:col-span-7">
          <div className="relative">
            <MediaFrame
              src={home.heroImageUrl}
              alt="Faizane Auliya Foundation students at a classroom assembly in Nashik"
              label="Hero photograph"
              tone="green"
              rounded="xl"
              priority
              sizes="(max-width: 1024px) 100vw, 55vw"
              className="aspect-[4/5] w-full sm:aspect-[3/2] lg:aspect-[4/5] xl:aspect-[16/13]"
            />
            <div
              className="pointer-events-none absolute -bottom-4 -right-4 hidden h-24 w-24 rounded-br-xl border-b-2 border-r-2 border-gold-400 lg:block"
              aria-hidden
            />
            <div
              className="pointer-events-none absolute -left-4 -top-4 hidden h-24 w-24 rounded-tl-xl border-l-2 border-t-2 border-gold-400 lg:block"
              aria-hidden
            />
          </div>
        </div>
      </div>
    </section>
  );
}
