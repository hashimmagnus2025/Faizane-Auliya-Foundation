"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion, type Variants } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Scroll-into-view reveal: gentle fade + rise, fires once.
 *
 * Progressive enhancement (robustness):
 *  - Content is VISIBLE by default (SSR / no-JS), so it is never blocked by
 *    animation. The hidden-then-reveal state only applies when JS is present
 *    (gated by the `.js` class set in the root layout) — see globals.css.
 *  - Uses IntersectionObserver (not Framer whileInView) so off-screen content
 *    reliably reveals and degrades gracefully.
 *  - `prefers-reduced-motion` → shown immediately, no transform.
 */
export function Reveal({
  children,
  delay = 0,
  className = "",
  as = "div",
}: {
  children: ReactNode;
  delay?: number;
  /** translate distance is handled via CSS; delay in seconds */
  y?: number;
  className?: string;
  as?: "div" | "li" | "span";
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const [shown, setShown] = useState(false);
  void as; // API kept for compatibility; always renders a div wrapper

  useEffect(() => {
    if (reduce) {
      setShown(true);
      return;
    }
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setShown(true);
            io.disconnect();
          }
        });
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.05 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduce]);

  return (
    <div
      ref={ref}
      className={`faf-reveal ${shown ? "is-in" : ""} ${className}`}
      style={delay ? { transitionDelay: `${delay}s` } : undefined}
    >
      {children}
    </div>
  );
}

/** Stagger variants retained for any Framer-based grouped reveals. */
export const staggerContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
};
