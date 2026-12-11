import { Admin } from "../models/Admin.js";
import { ApiError } from "../utils/ApiError.js";
import { hashPassword, toSafeAdmin } from "../services/auth.service.js";

export async function list(req, res) {
  const admins = await Admin.find({}).sort({ createdAt: 1 });
  res.status(200).json({ success: true, data: admins.map(toSafeAdmin) });
}

export async function create(req, res) {
  const { name, email, password, role } = req.body;
  const existing = await Admin.findOne({ email: email.toLowerCase() });
  if (existing) throw new ApiError(409, "An admin with this email already exists.");

  const passwordHash = await hashPassword(password);
  const admin = await Admin.create({ name, email, passwordHash, role });
  res.status(201).json({ success: true, message: "Admin created.", data: toSafeAdmin(admin) });
}

/** Self-lockout guard: a superadmin can never deactivate or demote their
 * own account through this endpoint — that would leave the system with no
 * way to re-grant access without direct database intervention. */
export async function update(req, res) {
  const target = await Admin.findById(req.params.id);
  if (!target) throw new ApiError(404, "Admin not found.");

  const isSelf = String(target._id) === String(req.admin._id);
  if (isSelf && (req.body.isActive === false || (req.body.role && req.body.role !== target.role))) {
    throw new ApiError(400, "You cannot change your own role or deactivate your own account.");
  }

  Object.assign(target, req.body);
  await target.save();
  res.status(200).json({ success: true, message: "Admin updated.", data: toSafeAdmin(target) });
}
