import path from "path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The character file lives one level up (repo-root /data). Trace from the repo
  // root so Vercel bundles it with the server functions that read it.
  outputFileTracingRoot: path.join(__dirname, ".."),
  outputFileTracingIncludes: {
    "/**": ["../data/characters.json", "./data/characters.sample.json"],
  },
};

export default nextConfig;
