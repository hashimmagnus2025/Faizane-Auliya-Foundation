import mongoose from "mongoose";

const { Schema } = mongoose;

const donationCategorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    normalizedName: { type: String, required: true, select: false },
  },
  { timestamps: true },
);

donationCategorySchema.index({ normalizedName: 1 }, { unique: true });

export const DonationCategory = mongoose.model("DonationCategory", donationCategorySchema);
