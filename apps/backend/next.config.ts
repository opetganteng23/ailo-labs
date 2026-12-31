import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // The public site and the admin area have separate root layouts, so unmatched addresses need their own page.
    globalNotFound: true,
  },
  async headers() {
    return [
      {
        // Site styles and scripts carry ?v=<build id>, so a new build gets a new address. Requests without it are revalidated.
        source: "/site/:path*",
        has: [{ type: "query", key: "v" }],
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        // The PDF reader sits in a folder named after its version.
        source: "/site/vendor/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default nextConfig;
