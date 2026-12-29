"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

const LOGO_SRC = "/media/faizane-auliya-foundation-logo.jpeg";
const HOLD_MS = 650;
const FADE_MS = 500;

/**
 * Full-screen intro splash shown on every page load/navigation, as
 * requested — not a one-time-per-session gate. Pure client-side timer, so it
 * never blocks or delays the actual page (which is already rendered
 * underneath); it simply overlays briefly then fades. Skipped entirely under
 * prefers-reduced-motion, and never renders without JS (progressive
 * enhancement — the page is already fully usable underneath).
 */
export function SplashLoader({
  logoUrl,
  companyName,
}: {
  logoUrl?: string | null;
  companyName?: string;
}) {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<"in" | "out" | "done">("in");

  useEffect(() => {
    if (reduce) {
      setPhase("done");
      return;
    }
    const holdTimer = setTimeout(() => setPhase("out"), HOLD_MS);
    const doneTimer = setTimeout(() => setPhase("done"), HOLD_MS + FADE_MS);
    return () => {
      clearTimeout(holdTimer);
      clearTimeout(doneTimer);
    };
  }, [reduce]);

  if (phase === "done") return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[200] flex items-center justify-center bg-green-900 transition-opacity ease-standard ${
        phase === "out" ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
      style={{ transitionDuration: `${FADE_MS}ms` }}
    >
      <div className="flex flex-col items-center gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element -- admin-uploaded logos are remote and not in next.config's image domains */}
        <img
          src={logoUrl || LOGO_SRC}
          alt=""
          width={96}
          height={96}
          className="h-20 w-20 animate-splash-logo rounded-full bg-ivory object-contain p-1.5 shadow-lg sm:h-24 sm:w-24"
        />
        {companyName ? (
          <span className="animate-splash-text font-display text-body text-ivory opacity-0 sm:text-h4">
            {companyName}
          </span>
        ) : null}
      </div>
    </div>
  );
}
