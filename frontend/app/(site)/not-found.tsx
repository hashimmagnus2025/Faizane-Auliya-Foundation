import type { Metadata } from "next";
import { Home, Compass, Mail } from "lucide-react";
import { Section } from "@/components/ui/Section";
import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";
import { StarMotif } from "@/components/brand/StarMotif";
import { GirihTexture } from "@/components/brand/GirihTexture";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The page you are looking for could not be found.",
};

export default function NotFound() {
  return (
    <Section tone="canvas" className="overflow-hidden">
      <GirihTexture className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 text-green-700 opacity-[0.05]" />
      <Container className="relative flex flex-col items-center gap-6 py-10 text-center">
        <StarMotif className="h-12 w-12 text-gold-500" />
        <p className="font-display text-display leading-none text-green-900">404</p>
        <h1 className="text-h2">This page could not be found</h1>
        <p className="max-w-measure text-body-lg text-neutral-600">
          The page you&rsquo;re looking for may have moved or no longer exists.
          Let&rsquo;s get you back to the foundation&rsquo;s work.
        </p>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-4">
          <ButtonLink href="/" variant="primary" size="lg">
            <Home className="h-5 w-5" strokeWidth={1.75} />
            Back to home
          </ButtonLink>
          <ButtonLink href="/activities" variant="outline" size="lg">
            <Compass className="h-5 w-5" strokeWidth={1.75} />
            Our activities
          </ButtonLink>
          <ButtonLink href="/contact" variant="ghost" size="lg">
            <Mail className="h-5 w-5" strokeWidth={1.75} />
            Contact us
          </ButtonLink>
        </div>
      </Container>
    </Section>
  );
}
