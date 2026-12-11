import { authenticateAdmin, issueSessionToken, toSafeAdmin } from "../services/auth.service.js";
import { ApiError } from "../utils/ApiError.js";

/**
 * Returns the token in the JSON body (not a cookie) — this backend is only
 * ever reached server-to-server by the Next.js BFF layer, which is the one
 * that sets the httpOnly cookie on its own (frontend) origin. See
 * FAF_FULLSTACK_ARCHITECTURE.md §4.6 (Option B).
 */
export async function login(req, res, next) {
  const { email, password } = req.body;

  const result = await authenticateAdmin(email, password);
  if (!result.success) {
    // Deliberately generic — never reveals whether the email exists, the
    // password was wrong, or the account is inactive.
    next(new ApiError(401, "Invalid email or password."));
    return;
  }

  const token = issueSessionToken(result.admin);

  res.status(200).json({
    success: true,
    message: "Login successful.",
    data: { admin: toSafeAdmin(result.admin), token },
  });
}

/**
 * Stateless JWT: there is no server-side session to invalidate. This
 * endpoint exists for architectural completeness/symmetry and so the BFF
 * layer has something to call; the actual sign-out (clearing the httpOnly
 * cookie) happens in the Next.js route handler, which is the only place
 * that holds the cookie.
 */
export async function logout(req, res) {
  res.status(200).json({ success: true, message: "Logged out." });
}

export async function me(req, res) {
  res.status(200).json({ success: true, data: { admin: toSafeAdmin(req.admin) } });
}
