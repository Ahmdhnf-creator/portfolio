# Task 024 — Prisma Migrate Setup + Migration Baseline

- **Fase:** 1. Scaffold
- **Bergantung pada:** 018, 023
- **Spesifikasi PRD:** §10.2.5; §10.3.1; §16.4

## Tujuan

Mengaktifkan **Prisma Migrate**; membuat migration baseline pertama;
alur dev `migrate dev` & prod `migrate deploy`; migrasi memakai direct
connection (`DIRECT_URL`); repeatable.

## Persyaratan & aturan dari PRD

- Prisma Migrate mengelola perubahan struktur (§10.2.5).
- Koneksi direct untuk migrasi vs pooled runtime (§10.3.1).
- Konfigurasi Prisma selesai **sebelum** fitur database (§16.4; task 034+).

## Kriteria penyelesaian

- [ ] Folder `prisma/migrations/` + baseline migration ada.
- [ ] `npx prisma migrate dev` repeatable; `migrate deploy` untuk prod.
- [ ] Tidak menyentuh tabel internal Supabase Auth.

## Verifikasi

Reset + migrate dev sukses; schema DB match `schema.prisma`.
