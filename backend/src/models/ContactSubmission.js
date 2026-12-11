import mongoose from "mongoose";

const { Schema } = mongoose;

/** Public contact-form submissions. Never exposed publicly after creation —
 * only admins can read/list these. */
const contactSubmissionSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, default: null, trim: true },
    subject: { type: String, default: null, trim: true },
    message: { type: String, required: true },
    status: { type: String, enum: ["new", "read", "archived"], default: "new" },
  },
  { timestamps: true },
);

contactSubmissionSchema.index({ status: 1, createdAt: -1 });

export const ContactSubmission = mongoose.model("ContactSubmission", contactSubmissionSchema);
