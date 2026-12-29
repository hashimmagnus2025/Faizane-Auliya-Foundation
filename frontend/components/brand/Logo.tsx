import Link from "next/link";

/**
 * FAF logo — the foundation's real, original artwork.
 * Default logo used everywhere the Logo component doesn't receive an
 * explicit `src` — the footer (variant="light") uses its own file.
 */
const DEFAULT_LOGO_SRC = "/images/Logo.png";
const FOOTER_LOGO_SRC = "/images/footer-logo.jpeg";
const LOGO_W = 884;
const LOGO_H = 810;

export function Logo({
  variant = "default",
  className = "",
  src,
  alt,
}: {
  variant?: "default" | "light";
  className?: string;
  /** Overrides the default artwork — set from General Settings when an admin has uploaded a custom logo. */
  src?: string | null;
  alt?: string;
}) {
  const isLight = variant === "light";

  const image = (
    // eslint-disable-next-line @next/next/no-img-element -- admin-uploaded logos are remote and not in next.config's image domains
    <img
      src={src || (isLight ? FOOTER_LOGO_SRC : DEFAULT_LOGO_SRC)}
      alt={alt || "Faizane Auliya Foundation logo"}
      width={LOGO_W}
      height={LOGO_H}
      className={isLight ? "h-14 w-auto" : "h-20 w-auto"}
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
