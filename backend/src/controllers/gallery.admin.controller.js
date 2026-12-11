import { Gallery } from "../models/Gallery.js";
import { ApiError } from "../utils/ApiError.js";
import { cleanupReplacedImage } from "../services/imageReference.service.js";

export async function listAdmin(req, res) {
  const items = await Gallery.find({}).sort({ order: 1 });
  res.status(200).json({ success: true, data: items });
}

export async function create(req, res) {
  const count = await Gallery.countDocuments({});
  const item = await Gallery.create({ ...req.body, order: req.body.order ?? count });
  res.status(201).json({ success: true, message: "Image added.", data: item });
}

/** Multi-upload UX: one call creates several Gallery documents at once. */
export async function createBulk(req, res) {
  const { items } = req.body;
  if (!Array.isArray(items) || items.length === 0) {
    throw new ApiError(400, "items must be a non-empty array.");
  }
  let count = await Gallery.countDocuments({});
  const docs = items.map((item) => ({ ...item, order: count++ }));
  const created = await Gallery.insertMany(docs);
  res.status(201).json({ success: true, message: `${created.length} images added.`, data: created });
}

export async function update(req, res) {
  const item = await Gallery.findById(req.params.id);
  if (!item) throw new ApiError(404, "Gallery image not found.");

  const oldImage = item.image ? JSON.parse(JSON.stringify(item.image)) : null;

  Object.assign(item, req.body);
  await item.save();

  await cleanupReplacedImage("gallery", oldImage, req.body.image);

  res.status(200).json({ success: true, message: "Image updated.", data: item });
}

export async function remove(req, res) {
  const item = await Gallery.findById(req.params.id);
  if (!item) throw new ApiError(404, "Gallery image not found.");

  await Gallery.deleteOne({ _id: item._id });

  if (item.image?.filename) {
    await cleanupReplacedImage("gallery", item.image, null);
  }

  res.status(200).json({ success: true, message: "Image deleted." });
}

export async function reorder(req, res) {
  await Promise.all(
    req.body.order.map(({ id, order }) => Gallery.updateOne({ _id: id }, { order })),
  );
  res.status(200).json({ success: true, message: "Order updated." });
}
