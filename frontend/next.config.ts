import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */

    experimental: {
    serverActions: {
      bodySizeLimit: '5mb'
    }
  },

  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "mcleams-products-images.s3.us-east-2.amazonaws.com",
        pathname: "/products/**"
      },
      // duda?¿
      /*
      {
        protocol: 'http',
        hostname: process.env.DOMAIN_WITHOUT_PROTOCOL!
      }
      */
    ]
  }

};

export default nextConfig;
