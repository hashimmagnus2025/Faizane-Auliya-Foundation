import { cookies } from "next/headers";
import { ADMIN_SESSION_COOKIE, backendUrl } from "@/lib/admin-session";

export type AdminFetchResult = { status: number; body: unknown };

/**
 * Server-only: reads the httpOnly session cookie, forwards the request to
 * the Express backend with it as an `Authorization: Bearer` header (never
 * as a cookie — the backend never sees this cookie at all), and returns the
 * backend's status/body verbatim. The browser never sees the token: it only
 * ever talks to this same-origin Next.js route, which is the one thing
 * holding it.
 */
export async function adminFetch(path: string, init: RequestInit = {}): Promise<AdminFetchResult> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;

  if (!token) {
    return { status: 401, body: { success: false, error: { code: "UNAUTHORIZED", message: "Not authenticated." } } };
  }

  try {
    const res = await fetch(backendUrl(path), {
      ...init,
      headers: { ...init.headers, Authorization: `Bearer ${token}` },
    });
    const body = await res.json().catch(() => ({ success: false }));
    return { status: res.status, body };
  } catch {
    return {
      status: 502,
      body: { success: false, error: { code: "BACKEND_UNREACHABLE", message: "Unable to reach the server." } },
    };
  }
}

/** Maps an admin resource path's first segment(s) to the cache tag(s) that
 * must be invalidated after a successful mutation, so the public site shows
 * the change on its very next request. */
export function tagsForAdminPath(pathSegments: string[]): string[] {
  const [resource, slug] = pathSegments;
  switch (resource) {
    case "activities":
      return ["activities"];
    case "team":
      return ["team"];
    case "gallery":
      return ["gallery"];
    case "settings":
      return ["settings"];
    case "pages":
      return slug && /^[a-z0-9-]+$/.test(slug) ? [`page-${slug}`] : [];
    case "testimonials":
      return ["testimonials"];
    case "impact-stats":
      return ["impact-stats"];
    case "schemes":
      return ["schemes"];
    case "donation-tiers":
      return ["donation-tiers"];
    case "donation-categories":
      return ["donation-categories"];
    case "donations":
    case "contact-submissions":
    case "admins":
      return []; // operational records, not public-site cached content
    default:
      return [];
  }
}
