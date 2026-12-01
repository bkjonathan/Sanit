import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
    // The root layout is app/[locale]/layout.tsx, so unmatched URLs need a
    // standalone 404 page (app/global-not-found.tsx).
    globalNotFound: true,
  },
  // harfbuzzjs (text shaping for share images) loads its .wasm through
  // `new URL(…, import.meta.url)`. Bundled, that becomes a /_next/static URL
  // that Node then tries to open as a file, so load it from node_modules.
  serverExternalPackages: ["harfbuzzjs"],
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
