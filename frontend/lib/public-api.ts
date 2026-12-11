/** Public (unauthenticated) backend endpoints are safe to call directly
 * from the browser — the backend's CORS policy allows exactly this
 * frontend origin (see backend/src/app.js), and nothing here needs the
 * admin session. Reuses the same public asset-origin env var the image
 * URLs already use, rather than introducing a second "public backend URL"
 * variable. */
export function publicApiUrl(path: string): string {
  const base = process.env.NEXT_PUBLIC_BACKEND_ASSET_URL || "http://localhost:5000";
  return `${base}${path}`;
}
