import { Heart, Compass, Mail } from "lucide-react";
import { Section } from "@/components/ui/Section";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { StarMotif } from "@/components/brand/StarMotif";

const actions = [
  {
    icon: Heart,
    title: "Support the foundation",
    body: "Fund education, healthcare and welfare for families who need it.",
    href: "/donate",
    cta: "Donate",
  },
  {
    icon: Compass,
    title: "Explore our activities",
    body: "See the six programmes that make up our work across Nashik.",
    href: "/activities",
    cta: "Our activities",
  },
  {
    icon: Mail,
    title: "Talk to our team",
    body: "Questions, partnerships or volunteering — we'd love to hear from you.",
    href: "/contact",
    cta: "Contact us",
  },
];

/** Section 11 — Closing call to action, three clear next steps. */
export function FinalCta() {
  return (
    <Section tone="canvas">
      <Container>
        <Reveal className="mx-auto mb-12 flex max-w-2xl flex-col items-center gap-4 text-center">
          <StarMotif className="h-7 w-7 text-gold-500" />
          <span className="overline">Join us</span>
          <h2 className="text-h2">
            There are many ways to be part of this work
          </h2>
          <p className="text-body-lg text-neutral-600">
            Whether you give, learn or reach out — you help a family in Nashik
            move forward.
          </p>
        </Reveal>

        <div className="grid gap-6 md:grid-cols-3">
          {actions.map((a, i) => (
            <Reveal key={a.title} delay={i * 0.08}>
              <div className="flex h-full flex-col items-start gap-4 rounded-xl border border-neutral-200 bg-neutral-100 p-8 transition-all duration-base hover:border-gold-200 hover:shadow-md">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-md bg-green-700 text-gold-400">
                  <a.icon className="h-6 w-6" strokeWidth={1.75} />
                </span>
                <h3 className="font-display text-h4 text-green-900">{a.title}</h3>
                <p className="flex-1 text-body-sm text-neutral-600">{a.body}</p>
                <ButtonLink
                  href={a.href}
                  variant={i === 0 ? "primary" : "outline"}
                  external={false}
                >
                  {a.cta}
                </ButtonLink>
              </div>
            </Reveal>
          ))}
        </div>
      </Container>
    </Section>
  );
}
