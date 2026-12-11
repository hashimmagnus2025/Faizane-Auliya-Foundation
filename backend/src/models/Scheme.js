import mongoose from "mongoose";

const { Schema } = mongoose;

const imageSchema = new Schema(
  { url: String, filename: String, width: Number, height: Number },
  { _id: false },
);

/** A government welfare scheme or in-house programme the foundation helps
 * families access — content must come from the foundation, never invented. */
const schemeSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    icon: { type: String, default: null },
    reach: { type: String, default: null, trim: true },
    image: { type: imageSchema, default: null },
    benefits: { type: [String], default: [] },
    order: { type: Number, default: 0 },
    published: { type: Boolean, default: true },
  },
  { timestamps: true },
);

schemeSchema.index({ published: 1, order: 1 });

export const Scheme = mongoose.model("Scheme", schemeSchema);
