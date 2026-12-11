import { TeamMember } from "../models/TeamMember.js";
import { ApiError } from "../utils/ApiError.js";
import { cleanupReplacedImage } from "../services/imageReference.service.js";

export async function listAdmin(req, res) {
  const team = await TeamMember.find({}).sort({ order: 1 });
  res.status(200).json({ success: true, data: team });
}

export async function create(req, res) {
  const count = await TeamMember.countDocuments({});
  if (req.body.isPresident) {
    await TeamMember.updateMany({ isPresident: true }, { isPresident: false });
  }
  const member = await TeamMember.create({ ...req.body, order: req.body.order ?? count });
  res.status(201).json({ success: true, message: "Team member created.", data: member });
}

export async function update(req, res) {
  const member = await TeamMember.findById(req.params.id);
  if (!member) throw new ApiError(404, "Team member not found.");

  const oldPhoto = member.photo ? JSON.parse(JSON.stringify(member.photo)) : null;

  // Only one President at a time — setting this one unsets any other.
  if (req.body.isPresident === true) {
    await TeamMember.updateMany({ _id: { $ne: member._id }, isPresident: true }, { isPresident: false });
  }

  Object.assign(member, req.body);
  await member.save();

  await cleanupReplacedImage("team", oldPhoto, req.body.photo);

  res.status(200).json({ success: true, message: "Team member updated.", data: member });
}

export async function remove(req, res) {
  const member = await TeamMember.findById(req.params.id);
  if (!member) throw new ApiError(404, "Team member not found.");

  await TeamMember.deleteOne({ _id: member._id });

  if (member.photo?.filename) {
    await cleanupReplacedImage("team", member.photo, null);
  }

  res.status(200).json({ success: true, message: "Team member deleted." });
}

export async function reorder(req, res) {
  await Promise.all(
    req.body.order.map(({ id, order }) => TeamMember.updateOne({ _id: id }, { order })),
  );
  res.status(200).json({ success: true, message: "Order updated." });
}
