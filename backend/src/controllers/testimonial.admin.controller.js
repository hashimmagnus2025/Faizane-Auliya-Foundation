import { Testimonial } from "../models/Testimonial.js";
import { ApiError } from "../utils/ApiError.js";
import { cleanupReplacedImage } from "../services/imageReference.service.js";

export async function listAdmin(req, res) {
  const items = await Testimonial.find({}).sort({ order: 1 });
  res.status(200).json({ success: true, data: items });
}

export async function create(req, res) {
  const count = await Testimonial.countDocuments({});
  const item = await Testimonial.create({ ...req.body, order: req.body.order ?? count });
  res.status(201).json({ success: true, message: "Testimonial created.", data: item });
}

export async function update(req, res) {
  const item = await Testimonial.findById(req.params.id);
  if (!item) throw new ApiError(404, "Testimonial not found.");

  const oldImage = item.photo ? JSON.parse(JSON.stringify(item.photo)) : null;
  Object.assign(item, req.body);
  await item.save();

  await cleanupReplacedImage("testimonials", oldImage, req.body.photo);

  res.status(200).json({ success: true, message: "Testimonial updated.", data: item });
}

export async function remove(req, res) {
  const item = await Testimonial.findById(req.params.id);
  if (!item) throw new ApiError(404, "Testimonial not found.");

  await Testimonial.deleteOne({ _id: item._id });

  if (item.photo?.filename) {
    await cleanupReplacedImage("testimonials", item.photo, null);
  }

  res.status(200).json({ success: true, message: "Testimonial deleted." });
}

export async function reorder(req, res) {
  await Promise.all(req.body.order.map(({ id, order }) => Testimonial.updateOne({ _id: id }, { order })));
  res.status(200).json({ success: true, message: "Order updated." });
}
