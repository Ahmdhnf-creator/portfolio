// Konfigurasi Prisma CLI (Prisma v7 — `prisma7.config.ts` auto-discover).
// Prisma CLI TIDAK memuat `.env.local` otomatis; Next.js memuat `.env.local`
// (task 021), jadi muat juga di sini untuk perintah CLI (validate/generate/
// migrate). `.env.local` menang lebih dulu, `.env` fallback.
import { config as loadEnv } from "dotenv";
import { defineConfig } from "prisma/config";

loadEnv({ path: [".env.local", ".env"] });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    // Bun runtime; no `tsx`; no extra dependency. `prisma db seed` =
    // additive repeatable seed kategori + subkategori (task 038).
    seed: "bun prisma/seed.ts",
  },
  // `datasource.url` di Prisma v7 dipakai perintah CLI — Prisma Migrate,
  // introspection (§10.2.5). PRD §10.3.1: migrasi memakai koneksi direct,
  // yaitu `DIRECT_URL` (task 021/022). Prisma Client runtime TIDAK memakai
  // nilai ini — runtime memakai pooled `DATABASE_URL` via driver adapter di
  // `src/lib/db.ts`.
  datasource: {
    url: process.env["DIRECT_URL"],
  },
});
