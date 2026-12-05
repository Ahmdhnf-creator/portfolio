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

- [ ] `prisma/schema.prisma` valid (models ditambah task 034–036).
- [ ] `src/lib/db.ts` (nama mengacu task 015) singleton + `server-only`.
- [ ] `prisma generate` sukses.

## Verifikasi

`npx prisma validate` + `npx prisma generate` sukses; client usable.
