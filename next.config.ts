import type { NextConfig } from "next";

const nextConfig: NextConfig = {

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

export default nextConfig;
