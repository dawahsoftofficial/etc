import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // e2e builds use their own output folder so they never clobber a running dev server's .next
  distDir: process.env.NEXT_DIST_DIR || ".next",
  poweredByHeader: false,
  images: {
    // Only the site's own media is optimized (served by app/media from UPLOADS_DIR); no other hosts.
    localPatterns: [{ pathname: "/media/**", search: "" }],
  },
  experimental: {
    // enables forbidden() for role-gated admin pages
    authInterrupts: true,
    // uploads pass through middleware, which by default cuts request bodies at 10 MB; documents may be 15 MB
    middlewareClientMaxBodySize: "16mb",
  },
};

export default nextConfig;
