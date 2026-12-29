"use client";

import { Home, RotateCw } from "lucide-react";
import { Section } from "@/components/ui/Section";
import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";
import { Button } from "@/components/ui/Button";
import { StarMotif } from "@/components/brand/StarMotif";
import { GirihTexture } from "@/components/brand/GirihTexture";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <Section tone="canvas" className="overflow-hidden">
      <GirihTexture className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 text-green-700 opacity-[0.05]" />
      <Container className="relative flex flex-col items-center gap-6 py-10 text-center">
        <StarMotif className="h-12 w-12 text-gold-500" />
        <h1 className="text-h2">Something went wrong</h1>
        <p className="max-w-measure text-body-lg text-neutral-600">
          We hit an unexpected error loading this page. Please try again.
        </p>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-4">
          <Button type="button" variant="primary" size="lg" onClick={() => reset()}>
            <RotateCw className="h-5 w-5" strokeWidth={1.75} />
            Try again
          </Button>
          <ButtonLink href="/" variant="outline" size="lg">
            <Home className="h-5 w-5" strokeWidth={1.75} />
            Back to home
          </ButtonLink>
        </div>
      </Container>
    </Section>
  );
}
