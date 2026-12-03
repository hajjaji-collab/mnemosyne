import type { NextConfig } from "next";

// Self only. 'unsafe-inline' for scripts is needed by Next's inline RSC payload and the
// no-flash prefs script on statically rendered pages (nonces would force dynamic rendering).
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "media-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=(), browsing-topics=()",
  },
];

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
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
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
