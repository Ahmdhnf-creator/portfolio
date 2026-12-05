# Task 018 — Strategi Migration Database + Backup

- **Fase:** 0. Technical Planning
- **Bergantung pada:** 015, 016
- **Spesifikasi PRD:** §10.2.5 Prisma Migrate; §12.3; §12.10

## Tujuan

Menetapkan strategi **Prisma Migrate**: alur development vs production,
naming, review, baseline, rollback/restore, dan backup Supabase PostgreSQL;
konfigurasi pooled vs direct (§10.3.1).

## Persyaratan & aturan dari PRD

- Prisma Migrate mengelola perubahan struktur (§10.2.5).
- Migrasi menyentuh hanya skema aplikasi; tidak menyentuh tabel internal
  Supabase Auth.
- `DIRECT_URL` untuk migrasi, `DATABASE_URL` pooled runtime.

## Kriteria penyelesaian

- [ ] Alur migrate (dev `migrate dev`, prod `migrate deploy`) ditetapkan.
- [ ] Rencana backup/restore database dicatat.
- [ ] Keputusan dicatat; siap dikonsumsi task 024, 034–037.

## Verifikasi

Migration baseline (task 024) bisa dijalankan repeatable.
