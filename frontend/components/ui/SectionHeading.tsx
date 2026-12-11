import type { ReactNode } from "react";
import { Reveal } from "@/components/motion/Reveal";

/**
 * The signature FAF section opener: gold overline → serif headline → intro.
 */
export function SectionHeading({
  overline,
  title,
  intro,
  align = "left",
  onDark = false,
  as = "h2",
  className = "",
}: {
  overline?: string;
  title: ReactNode;
  intro?: ReactNode;
  align?: "left" | "center";
  onDark?: boolean;
  as?: "h1" | "h2" | "h3";
  className?: string;
}) {
  const Tag = as;
  const alignment = align === "center" ? "items-center text-center" : "items-start text-left";
  const titleSize = as === "h1" ? "text-h1" : "text-h2";
  return (
    <Reveal>
      <div className={`flex max-w-measure flex-col gap-4 ${alignment} ${className}`}>
        {overline ? (
          <span className={onDark ? "overline-on-dark" : "overline"}>
            {overline}
          </span>
        ) : null}
        <Tag className={`${titleSize} ${onDark ? "!text-ivory" : ""}`}>{title}</Tag>
        {intro ? (
          <p
            className={`text-body-lg ${
              onDark ? "text-green-100" : "text-neutral-600"
            }`}
          >
            {intro}
          </p>
        ) : null}
      </div>
    </Reveal>
  );
}
