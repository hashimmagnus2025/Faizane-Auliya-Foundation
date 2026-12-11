import { NextRequest, NextResponse } from "next/server";
import { ADMIN_SESSION_COOKIE, backendUrl } from "@/lib/admin-session";

/**
 * Clears the httpOnly session cookie — the real sign-out action, since this
 * is the only place that holds it. Also pings the backend's stateless
 * logout endpoint for architectural symmetry; its result doesn't affect
 * whether the browser is signed out (there is no server-side session to
 * fail to invalidate under a stateless JWT design).
 */
export async function POST(request: NextRequest) {
  const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;

  if (token) {
    try {
      await fetch(backendUrl("/api/auth/logout"), {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch {
      // Best-effort only — clearing the cookie below is what actually matters.
    }
  }

  const response = NextResponse.json({ success: true, message: "Logged out." });
  response.cookies.set(ADMIN_SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}
