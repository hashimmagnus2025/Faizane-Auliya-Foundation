import type { ReactNode } from "react";
import { Breadcrumbs, type Crumb } from "@/components/layout/Breadcrumbs";
import { Reveal } from "@/components/motion/Reveal";
import { StarMotif } from "@/components/brand/StarMotif";
import { GirihTexture } from "@/components/brand/GirihTexture";
import { siteUrl } from "@/content/site";

/**
 * Shared inner-page hero. Editorial band with breadcrumbs, overline, H1 and
 * lede. `tone` and the optional `aside` slot let each page vary its identity
 * while staying inside the system.
 */
export function PageHero({
  overline,
  title,
  lede,
  crumbs,
  tone = "canvas",
  aside,
}: {
  overline: string;
  title: ReactNode;
  lede?: ReactNode;
  crumbs: Crumb[];
  tone?: "canvas" | "inverse";
  aside?: ReactNode;
}) {
  const onDark = tone === "inverse";
  const bg = onDark ? "bg-green-700 text-ivory" : "bg-ivory text-charcoal";

  // BreadcrumbList JSON-LD derived from the same crumbs shown in the UI.
  // The current (last) item omits `item` per Google's guidance.
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.label,
      ...(c.href ? { item: `${siteUrl}${c.href === "/" ? "" : c.href}` } : {}),
    })),
  };

  return (
    <section className={`relative overflow-hidden ${bg}`}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <GirihTexture
        className={`pointer-events-none absolute -right-16 -top-16 h-72 w-72 ${
          onDark ? "text-gold-400 opacity-[0.08]" : "text-green-700 opacity-[0.05]"
        }`}
      />
      <div className="mx-auto grid max-w-content items-end gap-10 px-5 pb-14 pt-10 sm:px-8 lg:grid-cols-12 lg:px-12 lg:pb-20 lg:pt-14">
        <div className={aside ? "lg:col-span-7" : "lg:col-span-9"}>
          <Reveal>
            <Breadcrumbs items={crumbs} onDark={onDark} />
          </Reveal>
          <Reveal delay={0.05}>
            <span
              className={`mt-6 inline-flex items-center gap-2 ${
                onDark ? "overline-on-dark" : "overline"
              }`}
            >
              <StarMotif className={`h-4 w-4 ${onDark ? "text-gold-400" : "text-gold-600"}`} />
              {overline}
            </span>
          </Reveal>
          <Reveal delay={0.1}>
            <h1 className={`mt-4 text-h1 ${onDark ? "!text-ivory" : ""}`}>{title}</h1>
          </Reveal>
          {lede ? (
            <Reveal delay={0.16}>
              <p
                className={`mt-6 max-w-measure text-body-lg ${
                  onDark ? "text-green-100" : "text-neutral-600"
                }`}
              >
                {lede}
              </p>
            </Reveal>
          ) : null}
        </div>
        {aside ? <div className="lg:col-span-5">{aside}</div> : null}
      </div>
      <div
        className={`h-px w-full ${
          onDark
            ? "bg-gradient-to-r from-transparent via-gold-400/40 to-transparent"
            : "bg-gradient-to-r from-transparent via-neutral-300 to-transparent"
        }`}
      />
    </section>
  );
}
