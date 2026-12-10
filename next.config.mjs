/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    formats: ["image/avif", "image/webp"],
    // Remote patterns intentionally empty: real foundation imagery is served
    // from /public once supplied. Add hosts here only for verified sources.
    remotePatterns: [],
  },
};

export default nextConfig;
