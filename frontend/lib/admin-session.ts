import { cookies } from "next/headers";

/** Name of the httpOnly cookie holding the admin session JWT. Set/cleared
 * only by the Next.js Route Handlers in app/api/auth/** — never readable
 * from client-side JavaScript. */
export const ADMIN_SESSION_COOKIE = "faf_admin_session";

export type AdminProfile = {
  id: string;
  name: string;
  email: string;
  role: "superadmin" | "editor";
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
};

function backendUrl(path: string): string {
  const base = process.env.BACKEND_INTERNAL_URL;
  if (!base) {
    throw new Error(
      "BACKEND_INTERNAL_URL is not set. Copy frontend/.env.example to frontend/.env.local and configure it.",
    );
  }
  return `${base}${path}`;
}

/**
 * Server-only: reads the httpOnly session cookie and asks the backend to
 * independently verify it (signature, expiry, admin still active). Returns
 * `null` for any failure — missing cookie, expired/invalid token, or a
 * deactivated account — never throws for the "not logged in" case, since
 * that's the normal, expected outcome for most callers.
 */
export async function verifyAdminSession(): Promise<AdminProfile | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (!token) return null;

  try {
    const res = await fetch(backendUrl("/api/auth/me"), {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const body = await res.json();
    return body?.data?.admin ?? null;
  } catch {
    // Backend unreachable, etc. — treat as "not authenticated" rather than
    // crashing the page; the admin layout will redirect to /admin/login.
    return null;
  }
}

export { backendUrl };
