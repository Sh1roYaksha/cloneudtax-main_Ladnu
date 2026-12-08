import path from "node:path";
import { fileURLToPath } from "node:url";
import { boardDir } from "./scripts/board.mjs";

const root = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  webpack(config) {
    // `@board/...` resolves into boards/<NEXT_PUBLIC_BOARD>/, so only the
    // selected board's profile and DLC rates are bundled.
    config.resolve.alias["@board"] = boardDir(root);
    return config;
  },
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      {
        // Board datasets change rarely; let browsers/CDN reuse them for a day
        // and revalidate in the background after that.
        source: "/data/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
          },
        ],
      },
      {
        source: "/images/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=604800, stale-while-revalidate=2592000",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
