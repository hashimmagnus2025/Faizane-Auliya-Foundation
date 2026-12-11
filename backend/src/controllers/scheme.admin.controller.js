import { Scheme } from "../models/Scheme.js";
import { ApiError } from "../utils/ApiError.js";
import { cleanupReplacedImage } from "../services/imageReference.service.js";

export async function listAdmin(req, res) {
  const items = await Scheme.find({}).sort({ order: 1 });
  res.status(200).json({ success: true, data: items });
}

export async function create(req, res) {
  const existing = await Scheme.findOne({ slug: req.body.slug });
  if (existing) throw new ApiError(409, "A scheme with this slug already exists.");
  const count = await Scheme.countDocuments({});
  const item = await Scheme.create({ ...req.body, order: req.body.order ?? count });
  res.status(201).json({ success: true, message: "Scheme created.", data: item });
}

export async function update(req, res) {
  const item = await Scheme.findById(req.params.id);
  if (!item) throw new ApiError(404, "Scheme not found.");

  const oldImage = item.image ? JSON.parse(JSON.stringify(item.image)) : null;
  Object.assign(item, req.body);
  await item.save();

  await cleanupReplacedImage("schemes", oldImage, req.body.image);

  res.status(200).json({ success: true, message: "Scheme updated.", data: item });
}

export async function remove(req, res) {
  const item = await Scheme.findById(req.params.id);
  if (!item) throw new ApiError(404, "Scheme not found.");

  await Scheme.deleteOne({ _id: item._id });

  if (item.image?.filename) {
    await cleanupReplacedImage("schemes", item.image, null);
  }

  res.status(200).json({ success: true, message: "Scheme deleted." });
}

export async function reorder(req, res) {
  await Promise.all(req.body.order.map(({ id, order }) => Scheme.updateOne({ _id: id }, { order })));
  res.status(200).json({ success: true, message: "Order updated." });
}
