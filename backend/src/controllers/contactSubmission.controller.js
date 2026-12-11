import { ContactSubmission } from "../models/ContactSubmission.js";
import { ApiError } from "../utils/ApiError.js";

export async function create(req, res) {
  const submission = await ContactSubmission.create(req.body);
  res.status(201).json({ success: true, message: "Message received. We will get back to you soon.", data: { id: submission._id } });
}

export async function listAdmin(req, res) {
  const { status, page = "1", limit = "20" } = req.query;
  const query = {};
  if (status) query.status = status;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));

  const [items, total] = await Promise.all([
    ContactSubmission.find(query)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    ContactSubmission.countDocuments(query),
  ]);

  res.status(200).json({ success: true, data: items, meta: { total, page: pageNum, limit: limitNum } });
}

export async function updateStatus(req, res) {
  const submission = await ContactSubmission.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true },
  );
  if (!submission) throw new ApiError(404, "Message not found.");
  res.status(200).json({ success: true, message: "Status updated.", data: submission });
}

export async function remove(req, res) {
  const submission = await ContactSubmission.findByIdAndDelete(req.params.id);
  if (!submission) throw new ApiError(404, "Message not found.");
  res.status(200).json({ success: true, message: "Message deleted." });
}
