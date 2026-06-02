import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: false,       // dev-də double render/effect aradan qaldırır
  poweredByHeader: false,       // X-Powered-By header-ini gizlət
  compiler: {
    removeConsole: false,
  },
  experimental: {
    serverMinification: true,   // server bundle-ını kiçildir
  },
};

export default nextConfig;
