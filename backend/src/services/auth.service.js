import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { Admin } from "../models/Admin.js";

const SALT_ROUNDS = 12;

export async function hashPassword(plainPassword) {
  return bcrypt.hash(plainPassword, SALT_ROUNDS);
}

export async function verifyPassword(plainPassword, passwordHash) {
  return bcrypt.compare(plainPassword, passwordHash);
}

/**
 * Verifies email+password against the Admin collection. Always returns the
 * same generic failure for "no such email", "wrong password", and
 * "inactive account" — never reveals which one it was, so a caller can't
 * enumerate valid admin emails or distinguish a disabled account from a
 * typo'd password.
 */
export async function authenticateAdmin(email, plainPassword) {
  const admin = await Admin.findOne({ email: email.toLowerCase() }).select("+passwordHash");
  if (!admin || !admin.isActive) {
    return { success: false };
  }

  const valid = await verifyPassword(plainPassword, admin.passwordHash);
  if (!valid) {
    return { success: false };
  }

  admin.lastLoginAt = new Date();
  await admin.save();

  return { success: true, admin };
}

/** Signs a JWT carrying only the admin's id — no role/email embedded, so a
 * stale token can never serve outdated role/email data; every protected
 * request re-reads the current Admin document from the database. */
export function issueSessionToken(admin) {
  return jwt.sign({ sub: admin._id.toString() }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  });
}

/** Throws on invalid/expired/malformed tokens — callers must catch. */
export function verifySessionToken(token) {
  return jwt.verify(token, env.JWT_SECRET);
}

export function toSafeAdmin(admin) {
  return {
    id: admin._id.toString(),
    name: admin.name,
    email: admin.email,
    role: admin.role,
    isActive: admin.isActive,
    lastLoginAt: admin.lastLoginAt,
    createdAt: admin.createdAt,
  };
}
