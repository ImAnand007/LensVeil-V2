import type { NextConfig } from "next";

// `npm run build:static` makes a version that any plain web host can serve, from any folder.
const isStatic = process.env.NEXT_PUBLIC_LENSVEIL_STATIC === "1";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  ...(isStatic && {
    output: "export" as const,
    distDir: ".next-static",
    assetPrefix: ".",
    // Leaves out the tile route (route.ts), which needs a server.
    pageExtensions: ["tsx"],
  }),
};

export default nextConfig;
