"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { X, ChevronDown } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui/Button";
import { navLinks, contact } from "@/content/site";

export function MobileMenu({
  open,
  onClose,
  pathname,
}: {
  open: boolean;
  onClose: () => void;
  pathname: string;
}) {
  const reduce = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  // Scroll lock + Esc to close + focus management.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && panelRef.current) {
        const focusables = panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled])',
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const links = navLinks.filter((l) => l.href !== "/donate");

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[60] lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
          initial={{ opacity: reduce ? 1 : 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: reduce ? 1 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <button
            aria-label="Close menu"
            tabIndex={-1}
            onClick={onClose}
            className="absolute inset-0 bg-green-900/50 backdrop-blur-sm"
          />
          <motion.div
            ref={panelRef}
            className="absolute right-0 top-0 flex h-full w-[88%] max-w-sm flex-col bg-ivory shadow-lg"
            initial={{ x: reduce ? 0 : "100%" }}
            animate={{ x: 0 }}
            exit={{ x: reduce ? 0 : "100%" }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
              <Logo />
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close menu"
                className="inline-flex h-11 w-11 items-center justify-center rounded-md text-green-800 hover:bg-neutral-100"
              >
                <X className="h-6 w-6" strokeWidth={1.75} />
              </button>
            </div>

            <div className="px-5 pt-5">
              <ButtonLink href="/donate" variant="primary" className="w-full" onClick={onClose}>
                Donate
              </ButtonLink>
            </div>

            <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-5 py-4">
              <ul className="flex flex-col">
                {links.map((link) => {
                  const children = "children" in link ? link.children : undefined;
                  const active = children
                    ? children.some((c) => pathname.startsWith(c.href))
                    : link.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(link.href);

                  if (children) {
                    const isExpanded = expanded === link.label;
                    return (
                      <li key={link.label} className="border-b border-neutral-200/70">
                        <button
                          type="button"
                          onClick={() => setExpanded(isExpanded ? null : link.label)}
                          aria-expanded={isExpanded}
                          className={`flex w-full items-center justify-between py-4 font-display text-h4 ${
                            active ? "text-gold-700" : "text-green-800"
                          }`}
                        >
                          {link.label}
                          <ChevronDown
                            className={`h-5 w-5 transition-transform duration-fast ${isExpanded ? "rotate-180" : ""}`}
                            strokeWidth={2}
                          />
                        </button>
                        {isExpanded ? (
                          <ul className="flex flex-col pb-3 pl-4">
                            {children.map((child) => {
                              const childActive = pathname.startsWith(child.href);
                              return (
                                <li key={child.href}>
                                  <Link
                                    href={child.href}
                                    onClick={onClose}
                                    aria-current={childActive ? "page" : undefined}
                                    className={`block py-2.5 text-body ${
                                      childActive ? "text-gold-700" : "text-charcoal"
                                    }`}
                                  >
                                    {child.label}
                                  </Link>
                                </li>
                              );
                            })}
                          </ul>
                        ) : null}
                      </li>
                    );
                  }

                  return (
                    <li key={link.href} className="border-b border-neutral-200/70">
                      <Link
                        href={link.href}
                        onClick={onClose}
                        aria-current={active ? "page" : undefined}
                        className={`flex items-center justify-between py-4 font-display text-h4 ${
                          active ? "text-gold-700" : "text-green-800"
                        }`}
                      >
                        {link.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="border-t border-neutral-200 px-5 py-4 text-caption text-neutral-600">
              <a href={contact.phoneHref} className="block hover:text-green-700">
                {contact.phone}
              </a>
              <a href={`mailto:${contact.email}`} className="block hover:text-green-700">
                {contact.email}
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
