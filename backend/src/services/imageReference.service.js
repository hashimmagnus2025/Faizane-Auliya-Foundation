import { Activity } from "../models/Activity.js";
import { TeamMember } from "../models/TeamMember.js";
import { Gallery } from "../models/Gallery.js";
import { Page } from "../models/Page.js";
import { Testimonial } from "../models/Testimonial.js";
import { Scheme } from "../models/Scheme.js";
import { Setting } from "../models/Setting.js";
import { deleteFileSafely } from "./upload.service.js";

// `filename` is always a fresh crypto.randomUUID() (see middleware/upload.js)
// scoped to one module's folder, so matching on it alone is already
// unambiguous — and works the same whether the stored `url` is a local
// "/uploads/..." path or an absolute Vercel Blob URL.
const matchesImage = (image, filename) => image?.filename === filename;

const imageReferenceQuery = (field, filename) => ({ [`${field}.filename`]: filename });

function containsImage(value, filename) {
  if (!value || typeof value !== "object") return false;
  if (matchesImage(value, filename)) return true;
  return Object.values(value).some((child) =>
    Array.isArray(child)
      ? child.some((item) => containsImage(item, filename))
      : containsImage(child, filename),
  );
}

/** Search every model that can persist an uploaded-image reference. */
export async function isImageReferenced(moduleName, filename) {
  const [activities, team, gallery, testimonials, schemes, pages, settings] = await Promise.all([
    Activity.find(imageReferenceQuery("image", filename)).select("image").lean(),
    TeamMember.find(imageReferenceQuery("photo", filename)).select("photo").lean(),
    Gallery.find(imageReferenceQuery("image", filename)).select("image").lean(),
    Testimonial.find(imageReferenceQuery("photo", filename)).select("photo").lean(),
    Scheme.find(imageReferenceQuery("image", filename)).select("image").lean(),
    Page.find({}).select("sections seo.ogImage").lean(),
    Setting.find(imageReferenceQuery("general.logo", filename)).select("general.logo").lean(),
  ]);

  return (
    activities.some((doc) => matchesImage(doc.image, filename)) ||
    team.some((doc) => matchesImage(doc.photo, filename)) ||
    gallery.some((doc) => matchesImage(doc.image, filename)) ||
    testimonials.some((doc) => matchesImage(doc.photo, filename)) ||
    schemes.some((doc) => matchesImage(doc.image, filename)) ||
    pages.some(
      (doc) => containsImage(doc.sections, filename) || matchesImage(doc.seo?.ogImage, filename),
    ) ||
    settings.some((doc) => matchesImage(doc.general?.logo, filename))
  );
}

/**
 * Deletes `oldImage` from disk only if it's actually being replaced
 * (different filename) AND nothing else still references it. Safe to call
 * with `oldImage: null` (no-op). Never throws on the reference check or
 * missing-file case — a failed cleanup must never fail the save that
 * already succeeded.
 */
export async function cleanupReplacedImage(moduleName, oldImage, newImage) {
  if (!oldImage?.filename) return;
  if (newImage?.filename === oldImage.filename) return; // unchanged, keep it

  try {
    const stillReferenced = await isImageReferenced(moduleName, oldImage.filename);
    if (stillReferenced) return;
    await deleteFileSafely(moduleName, oldImage.filename);
  } catch (err) {
    console.error(`Failed to clean up replaced image (${moduleName}/${oldImage.filename}):`, err.message);
  }
}
