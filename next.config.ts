import withFlowbiteReact from "flowbite-react/plugin/nextjs";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "159.223.35.250",
      },
      {
        protocol: "https",
        hostname: "159.223.35.250",
      },
    ],
  },
  output: "standalone",
  // eslint: {
  //   ignoreDuringBuilds: true,
  // },
};

export default withFlowbiteReact(nextConfig);
