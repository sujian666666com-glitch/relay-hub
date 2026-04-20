import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

export default function nextConfig(phase: string): NextConfig {
  const isDevelopmentServer = phase === PHASE_DEVELOPMENT_SERVER;

  return {
    // Isolate dev and build outputs so running `next build` cannot corrupt the active dev server cache.
    distDir: isDevelopmentServer ? ".next-dev" : ".next-prod",
    transpilePackages: ["@relay-hub/core"],
    serverExternalPackages: ["better-sqlite3"],
    turbopack: {
      root: __dirname,
    },
  };
}
