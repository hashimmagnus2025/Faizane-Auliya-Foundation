import { Activity } from "../models/Activity.js";
import { ApiError } from "../utils/ApiError.js";
import { cleanupReplacedImage } from "../services/imageReference.service.js";

export async function listAdmin(req, res) {
  const activities = await Activity.find({}).sort({ order: 1 });
  res.status(200).json({ success: true, data: activities });
}

export async function create(req, res) {
  const existing = await Activity.findOne({ slug: req.body.slug });
  if (existing) {
    throw new ApiError(409, "An activity with this slug already exists.");
  }
  const count = await Activity.countDocuments({});
  const activity = await Activity.create({ ...req.body, order: req.body.order ?? count });
  res.status(201).json({ success: true, message: "Activity created.", data: activity });
}

export async function update(req, res) {
  const activity = await Activity.findById(req.params.id);
  if (!activity) throw new ApiError(404, "Activity not found.");

  const oldImage = activity.image ? JSON.parse(JSON.stringify(activity.image)) : null;

  Object.assign(activity, req.body);
  await activity.save();

  await cleanupReplacedImage("activities", oldImage, req.body.image);

  res.status(200).json({ success: true, message: "Activity updated.", data: activity });
}

export async function remove(req, res) {
  const activity = await Activity.findById(req.params.id);
  if (!activity) throw new ApiError(404, "Activity not found.");

  await Activity.deleteOne({ _id: activity._id });

  if (activity.image?.filename) {
    await cleanupReplacedImage("activities", activity.image, null);
  }

  res.status(200).json({ success: true, message: "Activity deleted." });
}

export async function reorder(req, res) {
  await Promise.all(
    req.body.order.map(({ id, order }) => Activity.updateOne({ _id: id }, { order })),
  );
  res.status(200).json({ success: true, message: "Order updated." });
}
