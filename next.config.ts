import type { NextConfig } from "next";

import { projects } from "./data/portfolio";

const nextConfig: NextConfig = {
  images: {
    deviceSizes: [640, 750, 828, 960, 1080, 1200, 1440, 1600, 1920, 2560, 3840],
  },
  async redirects() {
    return [
      {
        source: `/spatial/:direction(ridge|proof)/:slug(${projects.map((p) => p.slug).join("|")})`,
        destination: "/projects/:slug",
        permanent: true,
      },
      { source: "/spatial/ridge", destination: "/", permanent: true },
    ];
  },
};
export default nextConfig;
