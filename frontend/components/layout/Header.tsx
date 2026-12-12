"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui/Button";
import { navLinks } from "@/content/site";
import { MobileMenu } from "./MobileMenu";

export function Header({
  logoUrl,
  companyName,
}: {
  logoUrl?: string | null;
  companyName?: string;
}) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Primary nav (exclude Donate — it is the CTA button) for the desktop bar.
  const primary = navLinks.filter((l) => l.href !== "/donate");

  return (
    <header
      className={`sticky top-0 z-50 bg-white transition-all duration-base ease-standard ${scrolled
          ? "border-b border-neutral-200 shadow-sm"
          : "border-b border-transparent"
        }`}
    >
      <div
        className={`mx-auto flex max-w-wide items-center justify-between gap-6 px-5 sm:px-8 lg:px-12 2xl:px-16 transition-all duration-base ${scrolled ? "h-24" : "h-24"
          }`}
      >
        <Logo src={logoUrl} alt={companyName ? `${companyName} logo` : undefined} />

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-7">
            {primary.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative py-1 text-[0.9375rem] font-medium tracking-[0.02em] transition-colors duration-fast after:absolute after:-bottom-0.5 after:left-0 after:h-px after:bg-gold-500 after:transition-transform after:duration-base after:ease-standard ${active
                        ? "text-green-800 after:w-full after:scale-x-100"
                        : "text-charcoal after:w-full after:scale-x-0 hover:text-green-700 hover:after:scale-x-100"
                      }`}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <ButtonLink
            href="/donate"
            variant="primary"
            size="sm"
            className="hidden sm:inline-flex"
          >
            Donate
          </ButtonLink>
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            aria-expanded={menuOpen}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md text-green-800 hover:bg-neutral-100 lg:hidden"
          >
            <Menu className="h-6 w-6" strokeWidth={1.75} />
          </button>
        </div>
      </div>

      <MobileMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        pathname={pathname}
      />
    </header>
  );
}
