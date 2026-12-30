import mongoose from "mongoose";

const { Schema } = mongoose;
const socialSchema = new Schema(
  {
    label: { type: String, required: true, trim: true },
    href: { type: String, required: true, trim: true },
    icon: { type: String, required: true, enum: ["facebook", "youtube", "linkedin", "instagram"] },
  },
  { _id: false },
);

/**
 * Single-document collection (enforced by the unique `key:"global"` +
 * upsert-only access in the controller). Contact details and verified social
 * links are public-facing; payment details remain outside this model.
 */
const settingSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: "global" },
    contact: {
      phone: { type: String, default: null },
      phoneHref: { type: String, default: null },
      email: { type: String, default: null },
      address: { type: String, default: null },
      // Never fabricated — stays null until the foundation confirms hours,
      // exactly matching content/site.ts's existing VERIFY: flag.
      hours: { type: String, default: null },
      // Google Maps "embed" iframe src (maps.google.com/maps/embed?... or
      // google.com/maps/embed?...) — validated server-side to be a genuine
      // Google Maps embed URL, since it renders directly in an <iframe src>.
      mapEmbedUrl: { type: String, default: null },
    },
    socials: { type: [socialSchema], default: null },
    general: {
      companyName: { type: String, default: null },
      logo: {
        url: { type: String, default: null },
        filename: { type: String, default: null },
      },
    },
    whatsapp: {
      apiUrl: { type: String, default: null },
      apiKey: { type: String, default: null },
      enabled: { type: Boolean, default: false },
    },
  },
  { timestamps: true },
);

export const Setting = mongoose.model("Setting", settingSchema);
