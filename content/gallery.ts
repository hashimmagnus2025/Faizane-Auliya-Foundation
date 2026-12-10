/**
 * Gallery items.
 *
 * Photos downloaded directly from the live site's own gallery/activity pages
 * (fafnashik.com/wp-content/uploads/2025/03/...) — real, authentic FAF
 * documentary photographs, not generated or stock imagery. Duplicate uploads
 * found on the live site were de-duplicated by content hash. No event names
 * or dates were published on the live site beyond the upload date (~Feb 2025
 * per file metadata), so none are invented here.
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

const spans = ["wide", "square", "tall", "square", "square", "tall"] as const;

export const galleryItems: GalleryItem[] = Array.from({ length: 21 }, (_, i) => ({
  id: `faf-photo-${i + 1}`,
  src: `/images/gallery/gallery-final-${String(i + 1).padStart(2, "0")}.jpeg`,
  alt: `Faizane Auliya Foundation activity photograph ${i + 1}`,
  caption: null,
  tone: ["green", "ivory", "gold"][i % 3] as GalleryItem["tone"],
  span: spans[i % spans.length],
}));
