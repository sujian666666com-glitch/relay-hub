import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@relay-hub/core"],
  turbopack: {
    root: __dirname,
  },
};

export default nextConfig;
