import type { ElementType, ReactNode } from "react";

/** Centered content container. `wide` for hero/full-bleed, `narrow` for prose. */
export function Container({
  children,
  size = "default",
  className = "",
  as: Tag = "div",
}: {
  children: ReactNode;
  size?: "default" | "wide" | "narrow";
  className?: string;
  as?: ElementType;
}) {
  const max =
    size === "wide"
      ? "max-w-wide"
      : size === "narrow"
        ? "max-w-narrow"
        : "max-w-content";
  return (
    <Tag
      className={`mx-auto w-full px-5 sm:px-8 lg:px-12 2xl:px-16 ${max} ${className}`}
    >
      {children}
    </Tag>
  );
}
