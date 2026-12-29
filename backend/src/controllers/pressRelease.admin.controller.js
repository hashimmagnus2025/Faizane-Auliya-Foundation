import { PressRelease } from "../models/PressRelease.js";
import { ApiError } from "../utils/ApiError.js";
import { cleanupReplacedImage } from "../services/imageReference.service.js";

export async function listAdmin(req, res) {
  const items = await PressRelease.find({}).sort({ order: 1 });
  res.status(200).json({ success: true, data: items });
}

export async function create(req, res) {
  const existing = await PressRelease.findOne({ slug: req.body.slug });
  if (existing) throw new ApiError(409, "A press release with this slug already exists.");
  const count = await PressRelease.countDocuments({});
  const item = await PressRelease.create({ ...req.body, order: req.body.order ?? count });
  res.status(201).json({ success: true, message: "Press release created.", data: item });
}

export async function update(req, res) {
  const item = await PressRelease.findById(req.params.id);
  if (!item) throw new ApiError(404, "Press release not found.");

  const oldImage = item.image ? JSON.parse(JSON.stringify(item.image)) : null;
  Object.assign(item, req.body);
  await item.save();

  await cleanupReplacedImage("press-releases", oldImage, req.body.image);

  res.status(200).json({ success: true, message: "Press release updated.", data: item });
}

export async function remove(req, res) {
  const item = await PressRelease.findById(req.params.id);
  if (!item) throw new ApiError(404, "Press release not found.");

  await PressRelease.deleteOne({ _id: item._id });

  if (item.image?.filename) {
    await cleanupReplacedImage("press-releases", item.image, null);
  }

  res.status(200).json({ success: true, message: "Press release deleted." });
}

export async function reorder(req, res) {
  await Promise.all(req.body.order.map(({ id, order }) => PressRelease.updateOne({ _id: id }, { order })));
  res.status(200).json({ success: true, message: "Order updated." });
}
