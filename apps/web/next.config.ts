import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Consume the content workspace package as TypeScript source. */
  transpilePackages: ["@portfolio/content"],
};

export default nextConfig;
