import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: process.env.WARIGA_STANDALONE === "1" ? "standalone" : undefined,
  poweredByHeader: false,
};

export default nextConfig;
