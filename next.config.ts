import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  /* A stray package-lock.json in the home directory makes Next infer the wrong
     workspace root, which breaks build tracing. Pin it to this project. */
  outputFileTracingRoot: path.join(__dirname),

  poweredByHeader: false,

  images: {
    /* Next 16 only honours a `quality` prop listed here; anything else falls
       back to 75 with a warning. These are the values the components use. */
    qualities: [65, 70, 72, 75, 80],
  },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
    ];
  },
};

export default nextConfig;
