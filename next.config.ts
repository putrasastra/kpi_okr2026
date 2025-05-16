import type { NextConfig } from "next";
import withFlowbiteReact from "flowbite-react/plugin/nextjs";

const nextConfig: NextConfig = {
  images: {
    domains: ['159.223.35.250'],
  },
};

export default withFlowbiteReact(nextConfig);