import { ShieldCheck, MapPin, ListChecks, HeartHandshake, type LucideIcon } from "lucide-react";
import { Section } from "@/components/ui/Section";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";
import { getHomePageContent, getSchemes } from "@/lib/content-api";

const iconMap: Record<string, LucideIcon> = {
  ShieldCheck,
  MapPin,
  ListChecks,
  HeartHandshake,
};

/** Section 07 — Why support us. Trust via verifiable facts, not claims. */
export async function WhySupport() {
  const home = await getHomePageContent();
  const schemes = await getSchemes();
  const pillars = home.trustPillars;
  return (
    <Section tone="canvas">
      <Container>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Trust pillars */}
          <div className="lg:col-span-6">
            <SectionHeading
              overline="Why support us"
              title="Help you can trust, where it's needed most"
              intro="We keep our work specific, local and verifiable — so you always know what your support makes possible."
            />
            <div className="mt-10 grid gap-5 sm:grid-cols-2">
              {pillars.map((p, i) => {
                const Icon = iconMap[p.icon];
                return (
                <Reveal key={p.title} delay={i * 0.06}>
                  <div className="faf-card-hover flex h-full flex-col gap-3 rounded-lg border border-neutral-200 bg-neutral-100 p-6 hover:border-gold-300 hover:bg-ivory">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-md bg-ivory text-green-700 shadow-xs">
                      {Icon ? <Icon className="h-5 w-5" strokeWidth={1.75} /> : null}
                    </span>
                    <h3 className="font-display text-h4 text-green-900">
                      {p.title}
                    </h3>
                    <p className="text-body-sm text-neutral-600">{p.body}</p>
                  </div>
                </Reveal>
                );
              })}
            </div>
          </div>

          {/* Government schemes — verifiable transparency */}
          <div className="lg:col-span-6">
            <Reveal>
              <div className="rounded-xl border border-gold-200 bg-gold-50/60 p-7 md:p-9">
                <span className="overline">Government schemes we navigate</span>
                <h3 className="mt-3 text-h3 text-green-900">
                  Unlocking the support families are entitled to
                </h3>
                <ul className="mt-6 divide-y divide-gold-200/70">
                  {schemes.map((s) => (
                    <li
                      key={s.slug}
                      className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-green-900">{s.title}</p>
                        <p className="text-body-sm text-neutral-600">{s.description}</p>
                      </div>
                      {s.reach ? <span className="shrink-0 whitespace-nowrap text-caption font-semibold uppercase tracking-[0.08em] text-gold-700">{s.reach}</span> : null}
                    </li>
                  ))}
                  {schemes.length === 0 ? <li className="py-4 text-body-sm text-neutral-600">No programmes are currently published.</li> : null}
                </ul>
              </div>
            </Reveal>
          </div>
        </div>
      </Container>
    </Section>
  );
}
