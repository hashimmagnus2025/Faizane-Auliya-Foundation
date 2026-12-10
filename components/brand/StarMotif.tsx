import type { SVGProps } from "react";

/**
 * An 8-point interlaced Islamic star (girih-inspired) — the recurring
 * FAF accent mark used as a divider glyph and small ornament.
 * Decorative only: always rendered aria-hidden.
 */
export function StarMotif({
  className,
  ...props
}: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path
        d="M24 2 29.5 13.3 42 15.1 33 24 42 32.9 29.5 34.7 24 46 18.5 34.7 6 32.9 15 24 6 15.1 18.5 13.3Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
        opacity="0.9"
      />
      <path
        d="M24 9 27.8 16.9 36.5 18.1 30.3 24 36.5 29.9 27.8 31.1 24 39 20.2 31.1 11.5 29.9 17.7 24 11.5 18.1 20.2 16.9Z"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinejoin="round"
        opacity="0.5"
      />
    </svg>
  );
}
