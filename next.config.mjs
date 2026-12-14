/** @type {import('next').NextConfig} */
const nextConfig = {
  images: { domains: ["images.unsplash.com"] },
  async rewrites() {
    const backendOrigin = (process.env.LOOPLINK_BACKEND_ORIGIN || "http://localhost:3000").replace(/\\/$/, "");
    return [
      {
        // Preferred same-origin proxy used by the frontend API client.
        source: "/api/backend/:path*",
        destination: backendOrigin + "/api/v1/:path*",
      },
      {
        // Backwards compatibility for versioned paths used directly by pages.
        source: "/api/v1/:path*",
        destination: backendOrigin + "/api/v1/:path*",
      },
    ];
  },
};
export default nextConfig;
