import "server-only";

import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

// Prisma Client singleton (PRD §10.3.3): satu instance per proses —
// mencegah banyak instance saat hot-reload development Next.js.
// Server-only (§10.2.4/§12.2): import "server-only" membuat build error
// bila modul ini (dan Prisma Client / kredensial) masuk client component.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createPrismaClient(): PrismaClient {
  // Prisma v7: Prisma Client memakai driver adapter (query compiler);
  // koneksi runtime = pooled `DATABASE_URL` (§10.3.1) — berbeda dengan
  // `DIRECT_URL` yang dipakai Prisma Migrate (prisma7.config.ts).
  const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL,
  });
  return new PrismaClient({ adapter });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
