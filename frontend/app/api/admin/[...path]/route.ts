import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { adminFetch, tagsForAdminPath } from "@/lib/admin-api";
import { isSameOriginRequest } from "@/lib/csrf";
import { isAllowedUploadModule, isSafeUploadFilename } from "@/lib/admin-upload";

/**
 * Generic same-origin admin CRUD proxy. Real authorization happens at the
 * backend (independent JWT verification on every call, per the approved
 * BFF architecture) — this route's own job is narrower: never forward to
 * anything outside this allow-list, so it can't become an open proxy to
 * arbitrary backend paths.
 */
const ALLOWED_RESOURCES = new Set([
  "activities",
  "team",
  "gallery",
  "uploads",
  "pages",
  "settings",
  "donations",
  "donation-tiers",
  "donation-categories",
  "testimonials",
  "impact-stats",
  "schemes",
  "contact-submissions",
  "admins",
]);
async function handle(request: NextRequest, path: string[], method: string) {
  if (method !== "GET" && !isSameOriginRequest(request.headers.get("origin"), request.nextUrl.origin)) {
    return NextResponse.json(
      { success: false, error: { code: "CSRF_REJECTED", message: "Mutation requests must originate from this site." } },
      { status: 403 },
    );
  }

  const safePath = Array.isArray(path) ? path : [];
  const validUploadFilename =
    safePath[0] === "uploads" &&
    method === "DELETE" &&
    safePath.length === 3 &&
    isSafeUploadFilename(safePath[2]);
  if (
    !Array.isArray(path) ||
    safePath.length === 0 ||
    safePath.length > 4 ||
    safePath.some((segment, index) => !/^[A-Za-z0-9_-]+$/.test(segment) && !(index === 2 && validUploadFilename))
  ) {
    return NextResponse.json(
      { success: false, error: { code: "NOT_FOUND", message: "Invalid admin resource path." } },
      { status: 404 },
    );
  }

  const [resource] = safePath;
  if (!ALLOWED_RESOURCES.has(resource)) {
    return NextResponse.json(
      { success: false, error: { code: "NOT_FOUND", message: "Unknown admin resource." } },
      { status: 404 },
    );
  }
  if (
    resource === "uploads" &&
    (!isAllowedUploadModule(safePath[1]) ||
      !((method === "POST" && safePath.length === 2) || (method === "DELETE" && safePath.length === 3 && validUploadFilename)))
  ) {
    return NextResponse.json(
      { success: false, error: { code: "NOT_FOUND", message: "Unknown upload resource." } },
      { status: 404 },
    );
  }

  const search = request.nextUrl.searchParams.toString();
  const backendPath = `/api/admin/${safePath.map(encodeURIComponent).join("/")}${search ? `?${search}` : ""}`;
  const hasBody = method !== "GET" && method !== "DELETE";
  let requestBody: BodyInit | undefined;
  let requestHeaders: HeadersInit | undefined;
  if (hasBody) {
    if (resource === "uploads") {
      const contentType = request.headers.get("content-type") ?? "";
      const contentLength = Number(request.headers.get("content-length") ?? 0);
      if (!contentType.toLowerCase().startsWith("multipart/form-data") || contentLength > 6 * 1024 * 1024) {
        return NextResponse.json(
          { success: false, error: { code: "INVALID_UPLOAD", message: "Upload must be a multipart image under 5 MB." } },
          { status: contentLength > 6 * 1024 * 1024 ? 413 : 400 },
        );
      }
      try {
        const formData = await request.formData();
        const files = formData.getAll("image");
        const hasUnexpectedFields = Array.from(formData.keys()).some((key) => key !== "image");
        if (
          files.length !== 1 ||
          hasUnexpectedFields ||
          typeof files[0] === "string" ||
          files[0].size > 5 * 1024 * 1024
        ) {
          return NextResponse.json(
            { success: false, error: { code: "INVALID_UPLOAD", message: "Exactly one image under 5 MB is required." } },
            { status: files[0] && typeof files[0] !== "string" && files[0].size > 5 * 1024 * 1024 ? 413 : 400 },
          );
        }
        const imageForm = new FormData();
        imageForm.append("image", files[0], files[0].name);
        requestBody = imageForm;
      } catch {
        return NextResponse.json(
          { success: false, error: { code: "INVALID_UPLOAD", message: "The multipart upload could not be read." } },
          { status: 400 },
        );
      }
    } else {
      requestBody = await request.text();
      requestHeaders = { "Content-Type": "application/json" };
    }
  }

  const { status, body } = await adminFetch(backendPath, {
    method,
    headers: requestHeaders,
    body: requestBody,
  });

  if (status >= 200 && status < 300 && method !== "GET") {
    for (const tag of tagsForAdminPath(safePath)) {
      revalidateTag(tag);
    }
  }

  return NextResponse.json(body, { status });
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  return handle(request, (await params).path, "GET");
}
export async function POST(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  return handle(request, (await params).path, "POST");
}
export async function PUT(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  return handle(request, (await params).path, "PUT");
}
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  return handle(request, (await params).path, "PATCH");
}
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  return handle(request, (await params).path, "DELETE");
}
