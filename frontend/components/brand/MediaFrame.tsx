import Image from "next/image";
import { User } from "lucide-react";
import { GirihTexture } from "./GirihTexture";
import { StarMotif } from "./StarMotif";

/**
 * MediaFrame renders a real foundation photograph when `src` is supplied,
 * otherwise an honest, clearly-decorative geometric placeholder.
 *
 * Integrity rule (Phase 00/01): we NEVER present a stock or generated image
 * as a real FAF activity, beneficiary, or event. Until the client supplies
 * authentic photography, these frames stay visibly non-photographic.
 *
 * To use a real photo: place it in /public/images/... and pass `src`.
 */
export function MediaFrame({
  src,
  alt,
  label,
  tone = "green",
  className = "",
  rounded = "lg",
  priority = false,
  sizes = "(max-width: 768px) 100vw, 50vw",
  decorative = false,
  variant = "default",
}: {
  src?: string | null;
  alt: string;
  /** Short caption shown on the placeholder to say what photo belongs here. */
  label?: string;
  tone?: "green" | "gold" | "ivory";
  className?: string;
  rounded?: "md" | "lg" | "xl";
  priority?: boolean;
  /** Responsive `sizes` hint for next/image — tune per layout for performance. */
  sizes?: string;
  /**
   * When the frame sits inside an element that already provides an accessible
   * name (e.g. a gallery button), mark it decorative so it is removed from the
   * a11y tree and never conflicts with the parent's label (WCAG 2.5.3).
   */
  decorative?: boolean;
  /** "person" swaps the placeholder motif for a generic user-silhouette icon (team portraits). */
  variant?: "default" | "person";
}) {
  const radius =
    rounded === "xl" ? "rounded-xl" : rounded === "md" ? "rounded-md" : "rounded-lg";

  if (src) {
    return (
      <div
        className={`relative overflow-hidden ${radius} ${className}`}
        {...(decorative ? { "aria-hidden": true } : {})}
      >
        <Image
          src={src}
          alt={decorative ? "" : alt}
          fill
          priority={priority}
          sizes={sizes}
          className="object-cover"
        />
      </div>
    );
  }

  const tones = {
    green: "bg-green-800 text-gold-400/60",
    gold: "bg-gold-100 text-gold-600/50",
    ivory: "bg-neutral-100 text-green-700/30",
  }[tone];

  return (
    <div
      {...(decorative
        ? { "aria-hidden": true as const }
        : { role: "img", "aria-label": `${alt} (photograph to be supplied)` })}
      className={`relative flex items-center justify-center overflow-hidden ${radius} ${tones} ${className}`}
    >
      {variant === "person" ? null : (
        <GirihTexture className="pointer-events-none absolute inset-0 opacity-[0.12]" />
      )}
      {/* Decorative placeholder chrome — the role="img" + aria-label above is
          the accessible name; hide this from AT so it never conflicts with an
          interactive parent's label (WCAG 2.5.3 Label in Name). */}
      <div
        aria-hidden="true"
        className="relative flex flex-col items-center gap-3 px-6 text-center"
      >
        {variant === "person" ? (
          <User className="h-12 w-12 opacity-70" strokeWidth={1.25} />
        ) : (
          <StarMotif className="h-10 w-10 opacity-80" />
        )}
        {/* Suppress the visible caption on decorative frames: it would be
            rendered text that conflicts with an interactive parent's label
            (WCAG 2.5.3). Non-decorative frames keep the helpful caption. */}
        {label && !decorative && variant !== "person" ? (
          <span className="max-w-[22ch] text-caption font-medium uppercase tracking-[0.14em] opacity-80">
            {label}
          </span>
        ) : null}
      </div>
    </div>
  );
}
