import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  trailingSlash: true,
  // PostHog first-party proxy (same as securyblack.com). Its endpoints end in "/"
  // inconsistently and sendBeacon does not follow redirects, so /ingest must not
  // be redirected; the rewrite below covers both forms.
  skipTrailingSlashRedirect: true,
  // This site moved to securyblack.com on 2027-01-02. robots.txt and sitemap.xml
  // stay, so search engines keep finding the redirects.
  async redirects() {
    const agent = "https://securyblack.com/en/agents/cromoforge";
    return [
      { source: "/:path((?!ingest|_next|robots\\.txt|sitemap\\.xml|[0-9a-f]{32}\\.txt).*)", destination: agent, statusCode: 301 },
    ];
  },
  async rewrites() {
    return [
      { source: "/ingest/static/:path*", destination: "https://eu-assets.i.posthog.com/static/:path*" },
      { source: "/ingest/:path*", destination: "https://eu.i.posthog.com/:path*" },
    ];
  },
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
