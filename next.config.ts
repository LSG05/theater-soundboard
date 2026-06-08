import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Empty object silences the Turbopack warning/crash
  turbopack: {}, 

  // Keep exactly ONE webpack block for any custom plugins or asset loading
  webpack: (config) => {
    // If you had custom loaders or plugins, keep them here.
    // Otherwise, leaving it like this is perfectly safe.
    return config;
  },
};

export default nextConfig;