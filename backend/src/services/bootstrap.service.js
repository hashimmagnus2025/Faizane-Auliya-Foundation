import { Admin } from "../models/Admin.js";
import { hashPassword } from "./auth.service.js";

/**
 * Pure creation logic, no connect/disconnect — the caller (the CLI script
 * in production, a test's own isolated DB connection in tests) owns the
 * database connection lifecycle. Refuses if ANY Admin document exists,
 * regardless of role, so this can never be used to create a second
 * superadmin or silently overwrite one.
 */
export async function bootstrapSuperAdmin({ name, email, password }) {
  const existingCount = await Admin.countDocuments({});
  if (existingCount > 0) {
    return { created: false, reason: "admin_exists", existingCount };
  }

  const passwordHash = await hashPassword(password);
  const admin = await Admin.create({
    name,
    email,
    passwordHash,
    role: "superadmin",
    isActive: true,
  });

  return { created: true, admin };
}
