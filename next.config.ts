import type { NextConfig } from "next";

const nextConfig = {

  images: {
    domains: ['res.cloudinary.com'],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "example.com",
      },
    ],
  },
}

module.exports = nextConfig
export default nextConfig;
