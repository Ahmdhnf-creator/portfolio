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

- [x] Alur migrate (dev `migrate dev`, prod `migrate deploy`) ditetapkan.
- [x] Rencana backup/restore database dicatat.
- [x] Keputusan dicatat; siap dikonsumsi task 024, 034–037.

## Verifikasi

Migration baseline (task 024) bisa dijalankan repeatable.

## Keputusan (Ruling)

### Prisma Migrate (§10.2.5; tidak mengubah)

- **Prisma Migrate mengelola perubahan struktur.**
- **Development:** `prisma migrate dev` — buat migration baru + apply +
  regenerate client; **shadow DB** Prisma untuk validasi; `prisma db seed`
  repeatable (task 038); **tidak** `db push` untuk skema final.
- **Production:** `prisma migrate deploy` di pipeline Vercel/build atau
  sebelum rilis (§10.3.2); **tidak** `migrate dev` di prod; **tidak**
  `migrate reset` di prod.
- **Konfigurasi koneksi:** runtime **pooled `DATABASE_URL`**; migrasi
  **direct `DIRECT_URL`** (§10.3.1; task 015/023); Supabase pooler vs
  direct diverifikasi task 022.
- **Kompatibel Next.js + Vercel** (§10.3.2); **Prisma Client generate**
  sebelum build; singleton (§10.3.3); server-only.

### Naming & review

- Migration nama timestamp + deskripsi snake/kebab sesuai output Prisma;
  **review diff** sebelum apply prod; **schema** di `prisma/schema.prisma`;
  migrations di `prisma/migrations/`.
- **Baseline (task 024):** satu migration awal skema app; tidak menyentuh
  tabel internal Supabase Auth (§10.2.7); schema match; repeatable.
- **Hanya skema app;** **tidak menyentuh tabel auth internal.**

### Rollback / restore

- Prisma Migrate **tidak auto-down** migration prod; perubahan baru
  forward-only; kalau perlu undo, buat **migration koreksi baru**;
  **jangan** menghapus migration yang sudah di prod; restore dari backup
  untuk insiden data; jangan mengarang `migrate down`.
- **Backup Supabase PostgreSQL:** backup terjadwal Supabase (PITR/backup
  sesuai paket; diverifikasi) + snapshot sebelum migration prod; rencana
  **restore**; test restore; **jangan** mengarang kemampuan Supabase paket.

### Batas

- Tidak menambah teknologi; tidak mengubah PRD; **Prisma tidak mengelola
  tabel auth internal**; data seed bukan produk baru; backup bukan fitur app.

## Ruling (executing-plans)

PRD §10.2.5 mengunci Prisma Migrate; koneksi §10.3.1. Ruling memilih
dev `migrate dev` / prod `migrate deploy`, baseline, forward-only +
migration koreksi, backup Supabase + snapshot + restore test,
**tidak** auto-down. **Biaya jika salah:** verifikasi kemampuan backup
paket Supabase + output versi Prisma saat task 024/032.
