import { Activity } from "../models/Activity.js";
import { TeamMember } from "../models/TeamMember.js";
import { Gallery } from "../models/Gallery.js";
import { Page } from "../models/Page.js";
import { Testimonial } from "../models/Testimonial.js";
import { Scheme } from "../models/Scheme.js";
import { Setting } from "../models/Setting.js";
import { buildUploadUrl, deleteFileSafely } from "./upload.service.js";

const matchesImage = (image, filename, expectedUrl) =>
  image?.url === expectedUrl || (image?.filename === filename && !image.url);

const imageReferenceQuery = (field, filename, expectedUrl) => ({
  $or: [{ [`${field}.filename`]: filename }, { [`${field}.url`]: expectedUrl }],
});

function containsImage(value, filename, expectedUrl) {
  if (!value || typeof value !== "object") return false;
  if (matchesImage(value, filename, expectedUrl)) return true;
  return Object.values(value).some((child) =>
    Array.isArray(child)
      ? child.some((item) => containsImage(item, filename, expectedUrl))
      : containsImage(child, filename, expectedUrl),
  );
}

/** Search every model that can persist an uploaded-image reference. */
export async function isImageReferenced(moduleName, filename) {
  const expectedUrl = buildUploadUrl(moduleName, filename);
  const [activities, team, gallery, testimonials, schemes, pages, settings] = await Promise.all([
    Activity.find(imageReferenceQuery("image", filename, expectedUrl)).select("image").lean(),
    TeamMember.find(imageReferenceQuery("photo", filename, expectedUrl)).select("photo").lean(),
    Gallery.find(imageReferenceQuery("image", filename, expectedUrl)).select("image").lean(),
    Testimonial.find(imageReferenceQuery("photo", filename, expectedUrl)).select("photo").lean(),
    Scheme.find(imageReferenceQuery("image", filename, expectedUrl)).select("image").lean(),
    Page.find({}).select("sections seo.ogImage").lean(),
    Setting.find(imageReferenceQuery("general.logo", filename, expectedUrl)).select("general.logo").lean(),
  ]);

  return (
    activities.some((doc) => matchesImage(doc.image, filename, expectedUrl)) ||
    team.some((doc) => matchesImage(doc.photo, filename, expectedUrl)) ||
    gallery.some((doc) => matchesImage(doc.image, filename, expectedUrl)) ||
    testimonials.some((doc) => matchesImage(doc.photo, filename, expectedUrl)) ||
    schemes.some((doc) => matchesImage(doc.image, filename, expectedUrl)) ||
    pages.some(
      (doc) =>
        containsImage(doc.sections, filename, expectedUrl) ||
        matchesImage(doc.seo?.ogImage, filename, expectedUrl),
    ) ||
    settings.some((doc) => matchesImage(doc.general?.logo, filename, expectedUrl))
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
