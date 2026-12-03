import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Room filters keep the public "?kind=" URL, but serve a statically generated page,
  // so the filter works without JS (reading searchParams would make the page stream).
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: "/salles/:room",
          has: [{ type: "query", key: "kind", value: "(?<kind>fait|futur)" }],
          destination: "/salles/:room/filtre/:kind",
        },
        {
          source: "/frise",
          has: [{ type: "query", key: "room", value: "(?<room>[a-z]+)" }],
          destination: "/frise/salle/:room",
        },
      ],
    };
  },
};

export default nextConfig;
