import type { NextConfig } from "next";

// Builds plain files into /out, so any static host can serve the site.
const nextConfig: NextConfig = {
  output: "export",
  basePath: process.env.NEXT_PUBLIC_BASE || undefined,
};

export default nextConfig;
