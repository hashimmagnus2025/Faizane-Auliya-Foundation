import mongoose from "mongoose";

const { Schema } = mongoose;

const imageSchema = new Schema(
  { url: String, filename: String, width: Number, height: Number },
  { _id: false },
);

/** Only ever populated from real, verified testimonials supplied by the
 * foundation — never fabricated. */
const testimonialSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    role: { type: String, default: null, trim: true },
    quote: { type: String, required: true },
    photo: { type: imageSchema, default: null },
    order: { type: Number, default: 0 },
    published: { type: Boolean, default: true },
  },
  { timestamps: true },
);

testimonialSchema.index({ published: 1, order: 1 });

export const Testimonial = mongoose.model("Testimonial", testimonialSchema);
