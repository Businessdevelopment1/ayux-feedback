import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allows the API route to call the Google Apps Script endpoint
  // without CORS issues when running server-side
  experimental: {},
};

export default nextConfig;
