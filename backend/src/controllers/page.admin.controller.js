import { Page } from "../models/Page.js";
import { ApiError } from "../utils/ApiError.js";
import { cleanupReplacedImage } from "../services/imageReference.service.js";

function collectImages(value, images = []) {
  if (!value || typeof value !== "object") return images;
  if (Array.isArray(value)) {
    value.forEach((item) => collectImages(item, images));
    return images;
  }
  if (typeof value.filename === "string" && typeof value.url === "string") {
    images.push(value);
  }
  Object.values(value).forEach((item) => collectImages(item, images));
  return images;
}

export async function getAdmin(req, res) {
  const page = await Page.findOne({ slug: req.params.slug });
  res.status(200).json({ success: true, data: page ?? { slug: req.params.slug, sections: {}, seo: {} } });
}

export async function update(req, res) {
  const { slug } = req.params;
  const validSlugs = Page.schema.path("slug").enumValues;
  if (!validSlugs.includes(slug)) {
    throw new ApiError(404, "Unknown page.");
  }

  const existing = await Page.findOne({ slug });
  const oldSections = existing?.sections ? JSON.parse(JSON.stringify(existing.sections)) : {};
  const oldSeoImage = existing?.seo?.ogImage ? JSON.parse(JSON.stringify(existing.seo.ogImage)) : null;

  const page = await Page.findOneAndUpdate(
    { slug },
    { $set: { ...(req.body.sections ? { sections: req.body.sections } : {}), ...(req.body.seo ? { seo: req.body.seo } : {}) } },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
  );

  const oldImages = collectImages({ sections: oldSections, seo: { ogImage: oldSeoImage } });
  const cleanedFilenames = new Set();
  for (const image of oldImages) {
    if (cleanedFilenames.has(image.filename)) continue;
    cleanedFilenames.add(image.filename);
    await cleanupReplacedImage("pages", image, null);
  }

  res.status(200).json({ success: true, message: "Page updated.", data: page });
}
