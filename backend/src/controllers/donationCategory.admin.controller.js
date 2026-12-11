import { DonationCategory } from "../models/DonationCategory.js";
import { ApiError } from "../utils/ApiError.js";

const normalizedName = (name) => name.trim().toLocaleLowerCase("en");

function isDuplicateKeyError(error) {
  return error?.code === 11000;
}

export async function listAdmin(req, res) {
  const categories = await DonationCategory.find({}).sort({ name: 1 });
  res.status(200).json({ success: true, data: categories });
}

export async function create(req, res) {
  const nameKey = normalizedName(req.body.name);
  if (await DonationCategory.exists({ normalizedName: nameKey })) {
    throw new ApiError(409, "A donation category with this name already exists.");
  }

  try {
    const category = await DonationCategory.create({ name: req.body.name, normalizedName: nameKey });
    res.status(201).json({ success: true, message: "Donation category created.", data: category });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new ApiError(409, "A donation category with this name already exists.");
    }
    throw error;
  }
}

export async function update(req, res) {
  const nameKey = normalizedName(req.body.name);
  const duplicate = await DonationCategory.exists({
    normalizedName: nameKey,
    _id: { $ne: req.params.id },
  });
  if (duplicate) throw new ApiError(409, "A donation category with this name already exists.");

  try {
    const category = await DonationCategory.findByIdAndUpdate(
      req.params.id,
      { name: req.body.name, normalizedName: nameKey },
      { new: true, runValidators: true },
    );
    if (!category) throw new ApiError(404, "Donation category not found.");
    res.status(200).json({ success: true, message: "Donation category updated.", data: category });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new ApiError(409, "A donation category with this name already exists.");
    }
    throw error;
  }
}

export async function remove(req, res) {
  const category = await DonationCategory.findByIdAndDelete(req.params.id);
  if (!category) throw new ApiError(404, "Donation category not found.");
  res.status(200).json({ success: true, message: "Donation category deleted." });
}
