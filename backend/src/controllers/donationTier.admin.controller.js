import { DonationTier } from "../models/DonationTier.js";
import { ApiError } from "../utils/ApiError.js";

export async function listAdmin(req, res) {
  const tiers = await DonationTier.find({}).sort({ order: 1 });
  res.status(200).json({ success: true, data: tiers });
}

export async function create(req, res) {
  const count = await DonationTier.countDocuments({});
  const tier = await DonationTier.create({ ...req.body, order: req.body.order ?? count });
  res.status(201).json({ success: true, message: "Donation tier created.", data: tier });
}

export async function update(req, res) {
  const tier = await DonationTier.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!tier) throw new ApiError(404, "Donation tier not found.");
  res.status(200).json({ success: true, message: "Donation tier updated.", data: tier });
}

export async function remove(req, res) {
  const tier = await DonationTier.findByIdAndDelete(req.params.id);
  if (!tier) throw new ApiError(404, "Donation tier not found.");
  res.status(200).json({ success: true, message: "Donation tier deleted." });
}
