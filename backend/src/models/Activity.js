import mongoose from "mongoose";

const { Schema } = mongoose;

const imageSchema = new Schema(
  { url: String, filename: String, width: Number, height: Number },
  { _id: false },
);

const activitySchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    icon: { type: String, required: true },
    image: { type: imageSchema, default: null },
    order: { type: Number, default: 0 },
    published: { type: Boolean, default: true },
  },
  { timestamps: true },
);

activitySchema.index({ published: 1, order: 1 });

export const Activity = mongoose.model("Activity", activitySchema);
