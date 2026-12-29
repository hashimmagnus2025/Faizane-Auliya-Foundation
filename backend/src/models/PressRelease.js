import mongoose from "mongoose";

const { Schema } = mongoose;

const imageSchema = new Schema(
  { url: String, filename: String, width: Number, height: Number },
  { _id: false },
);

/** A news/press item published by the foundation — content must come from
 * the foundation, never invented. */
const pressReleaseSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    title: { type: String, required: true, trim: true },
    excerpt: { type: String, required: true },
    body: { type: String, default: null },
    date: { type: Date, required: true },
    image: { type: imageSchema, default: null },
    order: { type: Number, default: 0 },
    published: { type: Boolean, default: true },
  },
  { timestamps: true },
);

pressReleaseSchema.index({ published: 1, order: 1 });

export const PressRelease = mongoose.model("PressRelease", pressReleaseSchema);
