import mongoose from "mongoose";

const { Schema } = mongoose;

const seoSchema = new Schema(
  {
    title: { type: String, default: null },
    description: { type: String, default: null },
    ogImage: {
      type: new Schema({ url: String, filename: String }, { _id: false }),
      default: null,
    },
  },
  { _id: false },
);

/**
 * One document per route. Home, About, and Mission/Vision have validated
 * editable sections; other public route documents hold page-specific SEO.
 * Contact details and social links are stored separately in Setting.
 */
const pageSchema = new Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      enum: [
        "home",
        "about",
        "mission-vision",
        "contact-info",
        "footer",
        "activities",
        "team",
        "gallery",
        "testimonials",
        "donate",
        "contact",
      ],
    },
    sections: { type: mongoose.Schema.Types.Mixed, default: {} },
    seo: { type: seoSchema, default: () => ({}) },
  },
  { timestamps: true },
);

export const Page = mongoose.model("Page", pageSchema);
