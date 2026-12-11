import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ADMIN_SESSION_COOKIE, backendUrl } from "@/lib/admin-session";

/**
 * CSV export needs its own route rather than the generic `[...path]` admin
 * proxy: that proxy always calls `res.json()` on the backend response
 * (see adminFetch), which would fail/mangle a text/csv body. This route
 * streams the backend's CSV response through verbatim instead.
 */
export async function GET(request: NextRequest) {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (!token) {
    return NextResponse.json(
      { success: false, error: { code: "UNAUTHORIZED", message: "Not authenticated." } },
      { status: 401 },
    );
  }

  const search = request.nextUrl.searchParams.toString();
  let res: Response;
  try {
    res = await fetch(backendUrl(`/api/admin/donations/export${search}`), {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
  } catch {
    return NextResponse.json(
      { success: false, error: { code: "BACKEND_UNREACHABLE", message: "Unable to reach the server." } },
      { status: 502 },
    );
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({ success: false }));
    return NextResponse.json(body, { status: res.status });
  }

  const headers = new Headers({
    "Cache-Control": "no-store",
    "Content-Type": res.headers.get("content-type") ?? "text/csv; charset=utf-8",
    "Content-Disposition": res.headers.get("content-disposition") ?? "attachment; filename=\"donations.csv\"",
  });
  return new NextResponse(res.body, { status: 200, headers });
}
