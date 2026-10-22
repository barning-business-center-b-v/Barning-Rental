import type { NextConfig } from "next";
import { rentproRedirects } from "./redirects";

// Report-only for now: violations show up in the browser console without
// blocking anything. Switch the header name to "Content-Security-Policy"
// once it has run clean in production for a while.
const contentSecurityPolicy = [
  "default-src 'self'",
  // Next.js inlines bootstrap scripts; Turnstile loads from Cloudflare
  "script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://va.vercel-scripts.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://cdn.sanity.io",
  "font-src 'self'",
  "connect-src 'self' https://challenges.cloudflare.com",
  // Turnstile widget and the OpenStreetMap embed on /contact
  "frame-src https://challenges.cloudflare.com https://www.openstreetmap.org",
  "frame-ancestors 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=()",
  },
  { key: "Strict-Transport-Security", value: "max-age=63072000" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    remotePatterns:[
      {protocol: 'https', hostname: 'cdn.sanity.io'},
    ],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // The Sanity Studio needs eval and its own API hosts, so it gets no CSP
      {
        source: "/((?!studio).*)",
        headers: [
          {
            key: "Content-Security-Policy-Report-Only",
            value: contentSecurityPolicy,
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      // Old Rentpro URL. statusCode 301 instead of `permanent: true` (which sends 308).
      { source: "/relaties", destination: "/referenties", statusCode: 301 },
      ...rentproRedirects,
    ];
  },
};

export default nextConfig;
