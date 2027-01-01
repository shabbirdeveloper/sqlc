import type { NextConfig } from "next";

const noIndexHeaders = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  turbopack: {
    root: process.cwd(),
  },
  images: {
    // 60 is for soft illustrations; photos keep the default 75.
    qualities: [60, 75],
    // Teacher and staff photos uploaded from the admin portal.
    remotePatterns: [{ protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/team-photos/**" }],
  },
  experimental: {
    optimizePackageImports: ["lucide-react", "radix-ui"],
    serverActions: {
      bodySizeLimit: "16mb",
    },
  },
  async redirects() {
    return [
      {
        // Each priority country has one page; the old guides competed with it in search.
        source: "/:locale(en|ur|ar|fa)/locations/:country(usa|uk|canada|australia)",
        destination: "/en/countries/:country",
        permanent: true,
      },
      {
        // The Europe guide repeated the Germany, France and Italy pages; the country list replaces it.
        source: "/:locale(en|ur|ar|fa)/locations/europe",
        destination: "/:locale/countries",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains",
          },
        ],
      },
      {
        source: "/:locale(en|ur|ar|fa)/:section(admin|student|teacher|parent|staff|auth|login|forgot-password|update-password|unauthorized)/:path*",
        headers: noIndexHeaders,
      },
      { source: "/api/:path*", headers: noIndexHeaders },
      ...(process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production"
        ? [{ source: "/:path*", headers: noIndexHeaders }]
        : []),
    ];
  },
};

export default nextConfig;
