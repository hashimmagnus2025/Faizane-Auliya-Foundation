/**
 * Gallery items.
 *
 * Phase 00 found ~18 real photos on the live site (grid dated ~Feb 2025) with
 * NO per-photo captions, event names, or dates published. We therefore do not
 * invent any. Until the real image files + any captions are supplied, these
 * entries render as honest placeholders via MediaFrame (no `src`).
 *
 * To publish real photos: place files in /public/images/gallery/ and set
 * `src`; add a truthful `caption` only if the foundation provides one.
 */

export type GalleryItem = {
  id: string;
  src: string | null;
  alt: string;
  caption: string | null;
  tone: "green" | "gold" | "ivory";
  /** layout hint for the justified/masonry grid */
  span: "tall" | "wide" | "square";
};

const tones = ["green", "ivory", "gold"] as const;
const spans = ["square", "tall", "wide", "square", "square", "tall"] as const;

export const galleryItems: GalleryItem[] = Array.from({ length: 18 }, (_, i) => ({
  id: `faf-photo-${i + 1}`,
  src: null,
  alt: `Faizane Auliya Foundation activity photograph ${i + 1}`,
  caption: null,
  tone: tones[i % tones.length],
  span: spans[i % spans.length],
}));
