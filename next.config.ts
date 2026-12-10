import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: "reynev.com", pathname: "/cdn/shop/**" }],
  },
};

export default nextConfig;
