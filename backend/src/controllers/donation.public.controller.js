import { Donation } from "../models/Donation.js";
import { DonationCategory } from "../models/DonationCategory.js";
import { ApiError } from "../utils/ApiError.js";

export async function listCategories(req, res) {
  const categories = await DonationCategory.find({}).sort({ name: 1 });
  res.status(200).json({ success: true, data: categories });
}

/**
 * Records a donation pledge submitted from the public form. There is no
 * payment gateway involved — this is a record of intent for the admin team
 * to follow up on (e.g. after a bank transfer), not a confirmed payment.
 */
export async function createPledge(req, res) {
  const { donorName, donorEmail, donorPhone, amount, categoryId, panNumber, purpose, isAnonymous } = req.body;
  const category = await DonationCategory.findById(categoryId).select("name");
  if (!category) throw new ApiError(400, "Select an existing donation category.");

  const donation = await Donation.create({
    donorName,
    donorEmail,
    donorPhone,
    ...(panNumber ? { panNumber } : {}),
    amount,
    category: category.name,
    purpose: purpose || null,
    isAnonymous: Boolean(isAnonymous),
    status: "pledged",
    statusHistory: [{ status: "pledged", source: "public-form" }],
  });

  res.status(201).json({
    success: true,
    data: { donationId: donation._id },
  });
}
