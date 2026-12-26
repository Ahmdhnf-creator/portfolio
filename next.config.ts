import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
        pathname: "/storage/v1/object/public/admin-photos/**",
      },
      {
        protocol: "http",
        hostname: "localhost",
        pathname: "/storage/v1/object/public/admin-photos/**",
      },
    ],
    deviceSizes: [320, 640, 768, 1024, 1280, 1600],
  },
  cacheComponents: true,
  partialPrefetching: true,
  // Halaman 404 global (task 030; root layout di [lang], rute tak
  // dikenal): render `app/global-not-found.tsx`, full document + globals;
  // tidak ada fitur baru — konten i18n per task 009.
  experimental: {
    globalNotFound: true,
    serverActions: {
      bodySizeLimit: 10 * 1024 * 1024 + 20 * 1024, // 10MB file + multipart.
    },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
