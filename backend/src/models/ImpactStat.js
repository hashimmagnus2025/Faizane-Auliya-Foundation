import mongoose from "mongoose";

const { Schema } = mongoose;

/** e.g. { value: "300+", label: "students supported" }. Admin-entered, not
 * computed — the foundation is the source of truth for these figures. */
const impactStatSchema = new Schema(
  {
    value: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
    icon: { type: String, default: null },
    source: { type: String, default: null, trim: true },
    order: { type: Number, default: 0 },
    published: { type: Boolean, default: true },
  },
  { timestamps: true },
);

impactStatSchema.index({ published: 1, order: 1 });

export const ImpactStat = mongoose.model("ImpactStat", impactStatSchema);
