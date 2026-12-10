import type { ReactNode } from "react";

type Tone = "canvas" | "surface" | "inverse" | "inverse-deep";

const toneClasses: Record<Tone, string> = {
  canvas: "bg-ivory text-charcoal",
  surface: "bg-neutral-100 text-charcoal",
  inverse: "bg-green-700 text-ivory",
  "inverse-deep": "bg-green-800 text-ivory",
};

/**
 * A page "chapter". Standard vertical rhythm per FAF_RESPONSIVE_GUIDELINES.
 * Dark tones are used deliberately as chapters, never at random.
 */
export function Section({
  children,
  id,
  tone = "canvas",
  className = "",
  spacing = "default",
  as: Tag = "section",
}: {
  children: ReactNode;
  id?: string;
  tone?: Tone;
  className?: string;
  spacing?: "default" | "tight" | "none";
  as?: "section" | "div" | "footer";
}) {
  const pad =
    spacing === "none"
      ? ""
      : spacing === "tight"
        ? "py-14 md:py-20"
        : "py-16 md:py-24 lg:py-28";
  return (
    <Tag
      id={id}
      className={`relative ${toneClasses[tone]} ${pad} ${className}`}
    >
      {children}
    </Tag>
  );
}
