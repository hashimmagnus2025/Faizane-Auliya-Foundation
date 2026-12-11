import mongoose from "mongoose";

const { Schema } = mongoose;

const imageSchema = new Schema(
  { url: String, filename: String, width: Number, height: Number },
  { _id: false },
);

const teamMemberSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    bio: { type: String, default: null },
    photo: { type: imageSchema, default: null },
    isPresident: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
    published: { type: Boolean, default: true },
  },
  { timestamps: true },
);

teamMemberSchema.index({ published: 1, order: 1 });

export const TeamMember = mongoose.model("TeamMember", teamMemberSchema);
