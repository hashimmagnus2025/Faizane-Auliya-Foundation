import mongoose from "mongoose";

const { Schema } = mongoose;

const imageSchema = new Schema(
  {
    url: { type: String, required: true },
    filename: { type: String, required: true },
    width: Number,
    height: Number,
    alt: { type: String, required: true },
  },
  { _id: false },
);

const gallerySchema = new Schema(
  {
    image: { type: imageSchema, required: true },
    caption: { type: String, default: null },
    category: { type: String, default: null },
    tone: { type: String, enum: ["green", "ivory", "gold"], default: "ivory" },
    order: { type: Number, default: 0 },
    published: { type: Boolean, default: true },
  },
  { timestamps: true },
);

gallerySchema.index({ published: 1, order: 1 });

export const Gallery = mongoose.model("Gallery", gallerySchema);
