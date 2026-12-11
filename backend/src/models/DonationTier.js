import mongoose from "mongoose";

const { Schema } = mongoose;

/** Admin-curated suggested donation amounts shown on the donate form
 * alongside a free-form custom amount. Never invented client-side. */
const donationTierSchema = new Schema(
  {
    amount: { type: Number, required: true, min: 1 },
    label: { type: String, default: null },
    order: { type: Number, default: 0 },
    published: { type: Boolean, default: true },
  },
  { timestamps: true },
);

donationTierSchema.index({ published: 1, order: 1 });

export const DonationTier = mongoose.model("DonationTier", donationTierSchema);
