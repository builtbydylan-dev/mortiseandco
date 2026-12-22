import type { NextConfig } from "next";

/** The studio's main address. Visits to the old Built by Dylan domain are sent here. */
const MAIN_ORIGIN = "https://www.mortiseandco.com";

const nextConfig: NextConfig = {
  cacheComponents: true,
  async redirects() {
    return [
      {
        // builtbydylan.dev and www.builtbydylan.dev → same page on mortiseandco.com
        source: "/:path*",
        has: [{ type: "host", value: "(www\\.)?builtbydylan\\.dev" }],
        destination: `${MAIN_ORIGIN}/:path*`,
        permanent: true,
      },
    ];
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        // Tailwind is for globals.css. The scoped styles (*.module.css) are plain CSS, and stay modules.
        condition: { not: { path: "*.module.css" } },
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
