"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X, ChevronLeft, ChevronRight, ImageIcon } from "lucide-react";
import { MediaFrame } from "@/components/brand/MediaFrame";
import type { GalleryItem } from "@/content/gallery";

const spanClasses: Record<GalleryItem["span"], string> = {
  tall: "row-span-2 aspect-[4/5]",
  wide: "sm:col-span-2 aspect-[16/10]",
  square: "aspect-square",
};

/**
 * Responsive gallery grid with an accessible lightbox.
 * Works with real photos (when `src` is set) and gracefully shows honest
 * placeholders otherwise. Keyboard: arrows navigate, Esc closes.
 */
export function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState<number | null>(null);
  const open = index !== null;
  const closeRef = useRef<HTMLButtonElement>(null);
  const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const close = useCallback(() => setIndex(null), []);
  const prev = useCallback(
    () => setIndex((i) => (i === null ? i : (i - 1 + items.length) % items.length)),
    [items.length],
  );
  const next = useCallback(
    () => setIndex((i) => (i === null ? i : (i + 1) % items.length)),
    [items.length],
  );

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === "ArrowRight") next();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close, prev, next]);

  // restore focus to the tile that opened the lightbox
  useEffect(() => {
    if (!open || index === null) return;
    const triggers = triggerRefs.current;
    const i = index;
    return () => {
      triggers[i]?.focus();
    };
  }, [open, index]);

  const active = index !== null ? items[index] : null;

  return (
    <>
      <div className="grid auto-rows-[minmax(0,1fr)] grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((item, i) => (
          <button
            key={item.id}
            ref={(el) => {
              triggerRefs.current[i] = el;
            }}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`Open ${item.alt} in lightbox`}
            className={`group relative overflow-hidden rounded-lg focus-visible:outline-none ${spanClasses[item.span]}`}
          >
            <MediaFrame
              src={item.src}
              alt={item.alt}
              label="Photo to be supplied"
              tone={item.tone}
              decorative
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="h-full w-full transition-transform duration-base ease-standard group-hover:scale-[1.03]"
            />
            <span className="pointer-events-none absolute inset-0 rounded-lg ring-1 ring-inset ring-green-900/5 transition-colors group-hover:ring-gold-400/60" />
          </button>
        ))}
      </div>

      <AnimatePresence>
        {open && active && (
          <motion.div
            className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label={`Gallery image ${index! + 1} of ${items.length}`}
            initial={{ opacity: reduce ? 1 : 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: reduce ? 1 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <button
              aria-label="Close gallery"
              tabIndex={-1}
              onClick={close}
              className="absolute inset-0 bg-green-900/80 backdrop-blur-sm"
            />
            <div className="relative z-10 flex w-full max-w-4xl flex-col gap-3">
              <div className="flex items-center justify-between text-ivory">
                <span className="inline-flex items-center gap-2 text-caption">
                  <ImageIcon className="h-4 w-4 text-gold-400" aria-hidden />
                  {index! + 1} / {items.length}
                </span>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={close}
                  aria-label="Close gallery"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-md text-ivory hover:bg-ivory/10"
                >
                  <X className="h-6 w-6" strokeWidth={1.75} />
                </button>
              </div>

              <motion.div
                key={active.id}
                initial={reduce ? undefined : { opacity: 0, scale: 0.98 }}
                animate={reduce ? undefined : { opacity: 1, scale: 1 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="overflow-hidden rounded-xl"
              >
                <MediaFrame
                  src={active.src}
                  alt={active.alt}
                  label="Full-resolution photograph to be supplied"
                  tone={active.tone}
                  rounded="xl"
                  className="aspect-[3/2] w-full"
                />
              </motion.div>

              {active.caption ? (
                <p className="text-center text-body-sm text-green-100">
                  {active.caption}
                </p>
              ) : null}

              <div className="pointer-events-none absolute inset-y-0 left-0 right-0 flex items-center justify-between">
                <button
                  type="button"
                  onClick={prev}
                  aria-label="Previous image"
                  className="pointer-events-auto -ml-2 inline-flex h-12 w-12 items-center justify-center rounded-full bg-ivory/10 text-ivory backdrop-blur hover:bg-ivory/20 sm:-ml-6"
                >
                  <ChevronLeft className="h-6 w-6" strokeWidth={1.75} />
                </button>
                <button
                  type="button"
                  onClick={next}
                  aria-label="Next image"
                  className="pointer-events-auto -mr-2 inline-flex h-12 w-12 items-center justify-center rounded-full bg-ivory/10 text-ivory backdrop-blur hover:bg-ivory/20 sm:-mr-6"
                >
                  <ChevronRight className="h-6 w-6" strokeWidth={1.75} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
