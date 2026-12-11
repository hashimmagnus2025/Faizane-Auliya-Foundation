import { NextRequest, NextResponse } from "next/server";
import { ADMIN_SESSION_COOKIE, backendUrl } from "@/lib/admin-session";

const SESSION_COOKIE_MAX_AGE = 60 * 60 * 24; // 1 day — matches the backend's default JWT_EXPIRES_IN

/**
 * BFF proxy: the browser only ever talks to this same-origin route, never
 * to Express directly. This forwards credentials to the backend
 * server-to-server, then sets the httpOnly session cookie on ITS OWN
 * (frontend) response — the token itself is never sent back to the browser
 * in the JSON body. See FAF_FULLSTACK_ARCHITECTURE.md §4.6 (Option B).
 */
export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: { code: "MALFORMED_JSON", message: "Request body is not valid JSON." } },
      { status: 400 },
    );
  }

  let backendRes: Response;
  try {
    backendRes = await fetch(backendUrl("/api/auth/login"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    return NextResponse.json(
      { success: false, error: { code: "BACKEND_UNREACHABLE", message: "Unable to reach the server. Please try again." } },
      { status: 502 },
    );
  }

  const backendBody = await backendRes.json();

  if (!backendRes.ok) {
    // Forward the backend's status/message as-is (already generic/safe —
    // see auth.controller.js) — nothing additional to strip here.
    return NextResponse.json(backendBody, { status: backendRes.status });
  }

  const { admin, token } = backendBody.data;

  const response = NextResponse.json({
    success: true,
    message: backendBody.message,
    data: { admin }, // token intentionally omitted — it only ever lives in the httpOnly cookie below
  });

  response.cookies.set(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_COOKIE_MAX_AGE,
  });

  return response;
}
