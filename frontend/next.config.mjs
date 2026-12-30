/** @type {import('next').NextConfig} */

// Lets next/image optimize admin-uploaded photos (team/gallery/activities),
// served directly by the backend's /uploads static route — a different
// origin than this frontend. Falls back to localhost:5000 (the documented
// dev default) if NEXT_PUBLIC_BACKEND_ASSET_URL isn't set, so a missing env
// var degrades gracefully in local dev rather than breaking the config.
const backendAssetUrl = new URL(
  process.env.NEXT_PUBLIC_BACKEND_ASSET_URL || "http://localhost:5000",
);

const nextConfig = {
  reactStrictMode: true,
  images: {
    formats: ["image/avif", "image/webp"],
    // Real foundation imagery lives either in /public (original site
    // assets), as admin-uploaded files served by the backend at /uploads
    // (local/non-Vercel), or in Vercel Blob Storage (production on Vercel,
    // where the backend's own filesystem can't persist uploads) — all
    // first-party, verified sources.
    remotePatterns: [
      {
        protocol: backendAssetUrl.protocol.replace(":", ""),
        hostname: backendAssetUrl.hostname,
        port: backendAssetUrl.port,
        pathname: "/uploads/**",
      },
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
      },
    ],
  },
};

export default nextConfig;
