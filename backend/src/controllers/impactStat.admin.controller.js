import { ImpactStat } from "../models/ImpactStat.js";
import { ApiError } from "../utils/ApiError.js";

export async function listAdmin(req, res) {
  const items = await ImpactStat.find({}).sort({ order: 1 });
  res.status(200).json({ success: true, data: items });
}

export async function create(req, res) {
  const count = await ImpactStat.countDocuments({});
  const item = await ImpactStat.create({ ...req.body, order: req.body.order ?? count });
  res.status(201).json({ success: true, message: "Impact stat created.", data: item });
}

export async function update(req, res) {
  const item = await ImpactStat.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!item) throw new ApiError(404, "Impact stat not found.");
  res.status(200).json({ success: true, message: "Impact stat updated.", data: item });
}

export async function remove(req, res) {
  const item = await ImpactStat.findByIdAndDelete(req.params.id);
  if (!item) throw new ApiError(404, "Impact stat not found.");
  res.status(200).json({ success: true, message: "Impact stat deleted." });
}

export async function reorder(req, res) {
  await Promise.all(req.body.order.map(({ id, order }) => ImpactStat.updateOne({ _id: id }, { order })));
  res.status(200).json({ success: true, message: "Order updated." });
}
