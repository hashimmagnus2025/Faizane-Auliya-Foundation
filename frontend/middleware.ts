import { NextRequest, NextResponse } from "next/server";
import { ADMIN_SESSION_COOKIE } from "@/lib/admin-session";

/**
 * Coarse, cookie-presence-only gate — UX convenience, NOT the real security
 * boundary (Edge Middleware can't verify the JWT signature against the
 * backend without an extra network round-trip on every request). The real
 * verification happens in app/admin/layout.tsx (which calls the backend via
 * verifyAdminSession()) and independently again on every backend API call
 * via requireAuth. A forged/expired cookie passes this check but is
 * rejected by both of those.
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasSessionCookie = Boolean(request.cookies.get(ADMIN_SESSION_COOKIE)?.value);

  if (pathname === "/admin/login") {
    return NextResponse.next();
  }

  if (pathname.startsWith("/admin") && !hasSessionCookie) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
