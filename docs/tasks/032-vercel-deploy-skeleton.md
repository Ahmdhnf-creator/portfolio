# Task 032 — Setup Vercel + Env + Build + Smoke Deploy

- **Fase:** 1. Scaffold
- **Bergantung pada:** 021, 022, 023, 024
- **Spesifikasi PRD:** §10.1 Vercel; §10.3.2; §10.4; §14 hosting diputuskan

## Tujuan

Menghubungkan project ke **Vercel**, mengatur env (§10.4) di Vercel,
memastikan `npm run build` + Prisma generate + `migrate deploy` kompatibel
serverless, smoke deploy (tanpa domain final; domain diset task 102),
built-in logging aktif (§11).

## Kriteria penyelesaian

- [ ] Build + deploy preview sukses; env terisi (tidak ada secret di repo).
- [ ] Prisma kompatibel Vercel; migrasi prod via `migrate deploy`.
- [ ] Smoke test halaman dasar.

## Verifikasi

Preview URL live; build log bersih.
