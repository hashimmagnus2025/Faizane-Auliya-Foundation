import type { ReactNode } from "react";
import { Section } from "@/components/ui/Section";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { StarMotif } from "@/components/brand/StarMotif";
import { GirihTexture } from "@/components/brand/GirihTexture";

type Action = {
  label: string;
  href: string;
  variant?: "gold" | "onDark" | "primary" | "outline";
  external?: boolean;
};

/** Reusable closing CTA band (green chapter). */
export function CtaBand({
  title,
  body,
  actions,
}: {
  title: ReactNode;
  body?: ReactNode;
  actions: Action[];
}) {
  return (
    <Section tone="inverse-deep" className="overflow-hidden">
      <GirihTexture className="pointer-events-none absolute -left-16 top-1/2 h-80 w-80 -translate-y-1/2 text-gold-400 opacity-[0.06]" />
      <Container className="relative">
        <Reveal className="mx-auto flex max-w-3xl flex-col items-center gap-5 text-center">
          <StarMotif className="h-7 w-7 text-gold-400" />
          <h2 className="text-h2 !text-ivory">{title}</h2>
          {body ? <p className="text-body-lg text-green-100">{body}</p> : null}
          <div className="mt-2 flex flex-wrap items-center justify-center gap-4">
            {actions.map((a) => (
              <ButtonLink
                key={a.label}
                href={a.href}
                external={a.external}
                variant={a.variant ?? "gold"}
                size="lg"
              >
                {a.label}
              </ButtonLink>
            ))}
          </div>
        </Reveal>
      </Container>
    </Section>
  );
}
