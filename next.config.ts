import type { NextConfig } from "next";

/**
 * Content-Security-Policy (STANDARDS §8).
 *
 * - `script-src 'unsafe-inline'`: required for the no-flash theme script and
 *   Next.js bootstrap inline scripts (documented exception; no nonce plumbing in v2).
 * - `'unsafe-eval'` is allowed ONLY outside production builds (React dev tooling).
 * - `worker-src blob:`: fflate builds its zip workers from blob URLs.
 * - `img-src blob: data:`: all image previews are local object/data URLs.
 * - GTM/GA hosts are listed but the GTM script itself only loads after explicit
 *   consent AND only in production with NEXT_PUBLIC_GTM_ID set (STANDARDS §6).
 * - No other external host is permitted: no image byte can leave the browser
 *   except an explicit user-triggered AI request to a same-origin /api route.
 */
const isDev = process.env.NODE_ENV !== "production";

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://www.googletagmanager.com`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data: https://www.googletagmanager.com",
  "font-src 'self'",
  "connect-src 'self' https://www.googletagmanager.com https://www.google-analytics.com",
  "worker-src 'self' blob:",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "X-Frame-Options", value: "DENY" },
];

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
