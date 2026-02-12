import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "placehold.co", // We are telling Next.js this site is safe
      },
      {
        protocol: "https",
        hostname: "i.pravatar.cc", // (Optional) If you use this for avatars later
      },
    ],
  },
};

export default nextConfig;