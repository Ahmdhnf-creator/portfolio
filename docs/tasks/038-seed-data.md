# Task 038 — Seed Data Kategori + Subkategori + (Opsional Konten Awal)

- **Fase:** 2. Skema Database Prisma
- **Bergantung pada:** 016, 034, 035
- **Spesifikasi PRD:** §5.3 contoh subkategori; §12.7

## Tujuan

`prisma/seed.ts`: empat kategori utama + **contoh subkategori awal PRD**
(§5.3) sebagai seed admin-managed; tidak mengunci; konten project tidak
diseed (tidak menambah data produk di luar PRD; data nyata diisi task 096).

## Kriteria penyelesaian

- [ ] Seed repeatable; tidak menduplikasi.
- [ ] Tidak menambah kategori di luar §5.3 tanpa keputusan.

## Verifikasi

`prisma db seed` sukses; filter public mencerminkan seed.
