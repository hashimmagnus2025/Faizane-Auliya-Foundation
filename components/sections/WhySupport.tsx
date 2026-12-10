import { ShieldCheck, MapPin, ListChecks, HeartHandshake } from "lucide-react";
import { Section } from "@/components/ui/Section";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";
import { schemes } from "@/content/impact";
import { foundation } from "@/content/site";

const pillars = [
  {
    icon: ShieldCheck,
    title: "A registered foundation",
    // Only states the registration number/year — no unsupported 80G/tax claims.
    body: `Officially registered since ${foundation.registeredYear} (Reg. ${foundation.registrationNo}), operating openly in Nashik.`,
  },
  {
    icon: MapPin,
    title: "Local and accountable",
    body: "Run from Bharat Nagar by people who live in the community they serve — no distant intermediaries.",
  },
  {
    icon: ListChecks,
    title: "Transparent, scheme-led help",
    body: "We connect families to specific government welfare schemes with defined benefits, so support is traceable.",
  },
  {
    icon: HeartHandshake,
    title: "Service rooted in faith",
    body: "Our work is grounded in compassion and dignity for every person we assist, whatever their circumstances.",
  },
];

/** Section 07 — Why support us. Trust via verifiable facts, not claims. */
export function WhySupport() {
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
              {pillars.map((p, i) => (
                <Reveal key={p.title} delay={i * 0.06}>
                  <div className="flex h-full flex-col gap-3 rounded-lg border border-neutral-200 bg-neutral-100 p-6">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-md bg-ivory text-green-700 shadow-xs">
                      <p.icon className="h-5 w-5" strokeWidth={1.75} />
                    </span>
                    <h3 className="font-display text-h4 text-green-900">
                      {p.title}
                    </h3>
                    <p className="text-body-sm text-neutral-600">{p.body}</p>
                  </div>
                </Reveal>
              ))}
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
                      key={s.name}
                      className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-green-900">{s.name}</p>
                        <p className="text-body-sm text-neutral-600">
                          {s.detail}
                        </p>
                      </div>
                      <span className="shrink-0 whitespace-nowrap text-caption font-semibold uppercase tracking-[0.08em] text-gold-700">
                        {s.reach}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
        </div>
      </Container>
    </Section>
  );
}
