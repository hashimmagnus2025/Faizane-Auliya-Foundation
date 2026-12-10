import type { SVGProps } from "react";

/**
 * Seamless low-opacity girih (Islamic geometric) tile used as subtle section
 * texture. Decorative only. Control intensity with the wrapper's opacity.
 */
export function GirihTexture({
  className,
  ...props
}: SVGProps<SVGSVGElement>) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      width="100%"
      height="100%"
      {...props}
    >
      <defs>
        <pattern
          id="faf-girih"
          width="80"
          height="80"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(0)"
        >
          <g fill="none" stroke="currentColor" strokeWidth="1">
            <path d="M40 0 50 30 80 40 50 50 40 80 30 50 0 40 30 30Z" />
            <circle cx="40" cy="40" r="6" />
            <path d="M0 0 16 16M80 0 64 16M0 80 16 64M80 80 64 64" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#faf-girih)" />
    </svg>
  );
}
