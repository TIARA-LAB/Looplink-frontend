/** @type {import('next').NextConfig} */
const nextConfig = {
  images: { domains: ["images.unsplash.com"] },
  async rewrites() {
    return [{
      source: "/api/backend/:path*",
      destination: \`\${process.env.LOOPLINK_BACKEND_ORIGIN ?? "http://localhost:3000"}/api/v1/:path*\`,
    }];
  },
};
export default nextConfig;
