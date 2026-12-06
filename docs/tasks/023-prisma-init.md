# Task 023 — Prisma Init + `schema.prisma` + Datasource + Prisma Client Singleton

- **Fase:** 1. Scaffold
- **Bergantung pada:** 016, 022
- **Spesifikasi PRD:** §10.2.1–5; §10.3

## Tujuan

Menginisialisasi **Prisma ORM**: `prisma/schema.prisma` dengan
`datasource db provider="postgresql"` (`DATABASE_URL` + `DIRECT_URL` untuk
migrate), `generator client`, dan **Prisma Client singleton** untuk Next.js
server (hindari banyak instance development, §10.3.3); server-only.

## Persyaratan & aturan dari PRD

- Prisma ORM utama (§10.2.1); skema mendefinisikan model/field/relasi (§10.2.3).
- Prisma Client operasi dari sisi server Next.js (§10.2.4).
- Tidak mengelola tabel internal Supabase Auth (§10.2.7).
- Kompatibel Next.js + Vercel (§10.3.2); instance efisien (§10.3.3).

## Kriteria penyelesaian

- [x] `prisma/schema.prisma` valid (models ditambah task 034–036).
- [x] `src/lib/db.ts` (nama mengacu task 015) singleton + `server-only`.
- [x] `prisma generate` sukses.

## Verifikasi

`npx prisma validate` + `npx prisma generate` sukses; client usable.

## Keputusan & temuan (task 023)

- **Versi dikunci: Prisma 7.10.1 stable** (`prisma`, `@prisma/client`,
  `@prisma/adapter-pg` sama-sama 7.10.1) — tag npm `latest` menunjuk
  `8.0.0-rc.40` (release candidate) dan **tidak dipakai**. `dotenv` devDep
  untuk `prisma7.config.ts`.
- **Prisma 7 berbeda dari v6** (dokumentasi resmi via skill `.agents/skills`):
  - `url`/`directUrl` **tidak lagi di `schema.prisma`** (validasi P1012
    menolak) → pindah ke **`prisma7.config.ts`** (auto-discover).
  - Generator baru **`prisma-client`** dengan `output` eksplisit:
    `src/generated/prisma` — **di-gitignore** + script `postinstall:
    prisma generate` (dan `db:generate`/`db:validate`) agar selalu tersedia.
  - **Driver adapter wajib**: Prisma Client runtime memakai
    `PrismaPg` (`@prisma/adapter-pg`) — bukan koneksi engine lama.
- **Pemetaan §10.3.1 di Prisma 7:** `prisma7.config.ts`
  `datasource.url = DIRECT_URL` (dipakai perintah CLI — Prisma Migrate /
  introspect, sesuai "connection URLs for Migrate to prisma.config.ts");
  **runtime** client = `DATABASE_URL` **pooled** via adapter di `src/lib/db.ts`.
  Keduanya menunjuk database yang sama (beda jalur: session pooler vs
  transaction pooler — task 022).
- **`src/lib/db.ts`:** `import "server-only"` (cara resmi Next 16 — build
  error bila masuk client component, §10.2.4/§12.2) + **singleton
  `globalThis`** (§10.3.3, satu instance per proses saat hot-reload).
- **Verifikasi nyata:**
  - `npx prisma validate` → valid 🚀; `npx prisma generate` → client
    generated ke `src/generated/prisma`.
  - **Query read-through aplikasi:** route uji sementara
    `GET /api/db-check` → `prisma.$queryRaw\`SELECT 1\`` →
    **`{"ok":true,"rows":[{"ok":1}]}`** (pooled `DATABASE_URL` via adapter);
    route dihapus setelah uji.
  - `lint`, `format:check`, `typecheck`, `build` hijau.
- **Temuan lingkungan:** toolchain jalan sebagai **proses Windows**
  (`C:\Program Files\nodejs`) di dalam WSL — curl WSL ke `localhost:3000`
  tidak nyambung; uji dev server pakai `curl.exe` Windows. Folder dev Next 16
  dengan prefix `__` diabaikan (uji awal 404; rename → 200).
- **`npm audit`: 3 high** — `effect` (ReDoS) lewat rantai `prisma` CLI
  (**dev-dependency saja**, tidak masuk bundle runtime). Belum ada versi
  stable yang memperbaiki (butuh rilis Prisma baru); dipantau saat upgrade —
  **tidak** dipaksa `audit fix --force` (bisa menaikkan mayor Prisma).
- **Skill resmi Prisma** (`prisma init`): `.agents/skills/` (dokumentasi
  CLI/client v7, dipertahankan sebagai referensi; masuk `.prettierignore`)
  + `skills-lock.json`; symlink absolut `.claude/` & `.windsurf/` dihapus
  (akan rusak di mesin lain). Placeholder `.env` dari `prisma init` dihapus —
  secrets tetap di `.env.local` (task 021).
- **Tidak menyentuh tabel internal Supabase Auth** (§10.2.7); belum ada
  model sama sekali (task 034–036); tidak menambah teknologi di luar
  daftar PRD (Prisma ORM + adapter resminya).
