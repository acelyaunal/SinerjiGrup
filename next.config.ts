import type { NextConfig } from "next";

import { securityHeaders } from "./src/lib/security-headers";

const standardPageExtensions = ["tsx", "ts", "jsx", "js"];

const config: NextConfig = {
  poweredByHeader: false,
  images: { qualities: [75, 85] },
  webpack(config) {
    if (process.env.BUILD_WITHOUT_WEBPACK_CACHE === "true") config.cache = false;
    return config;
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders() },
      { source: "/media/:asset(sinop-inceburun-[0-9]+-v1\\.avif)", headers: [
        { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
      ] },
    ];
  },
  agentRules: false,
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
  serverExternalPackages: ["pdfkit"],
  outputFileTracingIncludes: {
    "/api/yerel-portfoy/**": ["./data/ilanlar/*/*.webp"],
    "/portfoy/\\[slug\\]/brosur": ["./src/styles/fonts/*-pdf.ttf", "./public/media/*"],
  },
  pageExtensions: process.env.NODE_ENV === "development"
    ? ["dev.tsx", "dev.ts", ...standardPageExtensions]
    : standardPageExtensions,
};

export default config;
