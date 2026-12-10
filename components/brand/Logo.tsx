import Link from "next/link";
import Image from "next/image";

/**
 * FAF logo — the foundation's real, original artwork.
 * File: /public/media/faizane-auliya-foundation-logo.jpeg (renamed from the
 * supplied file only for a URL-safe path; the image bytes/artwork are
 * untouched — never recreate, redraw, recolor, or "correct" this asset).
 *
 * The artwork already contains the full wordmark and tagline, so no separate
 * text is rendered alongside it.
 */
const LOGO_SRC = "/media/faizane-auliya-foundation-logo.jpeg";
const LOGO_W = 884;
const LOGO_H = 810;

export function Logo({
  variant = "default",
  className = "",
}: {
  variant?: "default" | "light";
  className?: string;
}) {
  const isLight = variant === "light";

  const image = (
    <Image
      src={LOGO_SRC}
      alt="Faizane Auliya Foundation logo"
      width={LOGO_W}
      height={LOGO_H}
      className={isLight ? "h-14 w-auto" : "h-14 w-auto"}
    />
  );

  return (
    <Link
      href="/"
      className={`group inline-flex shrink-0 items-center ${className}`}
    >
      {isLight ? (
        // The source artwork has a white background — a light chip keeps it
        // legible and intentional against the dark green footer.
        <span className="rounded-lg bg-ivory p-1.5 shadow-sm">{image}</span>
      ) : (
        image
      )}
    </Link>
  );
}
