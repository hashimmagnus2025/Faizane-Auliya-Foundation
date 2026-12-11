import { ApiError } from "../utils/ApiError.js";
import { verifySessionToken } from "../services/auth.service.js";
import { Admin } from "../models/Admin.js";

/**
 * Independently verifies the admin session on every protected request —
 * this is the real security boundary, not the frontend's cookie-presence
 * check (which is UX only). Expects `Authorization: Bearer <jwt>`, set by
 * the Next.js BFF layer from the httpOnly cookie it holds; this backend
 * never reads cookies directly (the browser never calls it cross-origin).
 *
 * Re-reads the Admin document fresh on every request (rather than trusting
 * anything embedded in the token) so a deactivated account or role change
 * takes effect immediately, without waiting for the token to expire.
 */
export async function requireAuth(req, res, next) {
  const header = req.headers.authorization ?? "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    next(new ApiError(401, "Authentication required."));
    return;
  }

  let payload;
  try {
    payload = verifySessionToken(token);
  } catch {
    next(new ApiError(401, "Invalid or expired session."));
    return;
  }

  const admin = await Admin.findById(payload.sub);
  if (!admin || !admin.isActive) {
    next(new ApiError(401, "Invalid or expired session."));
    return;
  }

  req.admin = admin;
  next();
}

/** Role gate, layered on top of requireAuth. Not used by any route yet in
 * this phase (only superadmin/editor exist and nothing is role-restricted
 * until content/settings management is built), but included per the
 * approved architecture so later phases don't need to touch this file. */
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.admin || !roles.includes(req.admin.role)) {
      next(new ApiError(403, "You do not have permission to perform this action."));
      return;
    }
    next();
  };
}
