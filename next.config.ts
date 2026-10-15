import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    remotePatterns:[
      {protocol: 'https', hostname: 'cdn.sanity.io'},
    ],
  },
  async redirects() {
    return [
      // Old Rentpro URL. statusCode 301 instead of `permanent: true` (which sends 308).
      { source: "/relaties", destination: "/referenties", statusCode: 301 },
    ];
  },
};

export default nextConfig;
