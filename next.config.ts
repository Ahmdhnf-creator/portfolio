import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Halaman 404 global (task 030; root layout di [lang], rute tak
  // dikenal): render `app/global-not-found.tsx`, full document + globals;
  // tidak ada fitur baru — konten i18n per task 009.
  experimental: {
    globalNotFound: true,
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
