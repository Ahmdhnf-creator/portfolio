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

- [x] Folder `prisma/migrations/` + baseline migration ada.
      **Satisfied di task 034** (deferred oleh ruling task 024 karena
      schema masih kosong sampai model pertama): migration pertama
      `20261208140736_baseline_category_subcategory` berisi DDL nyata
      Category + SubCategory; `migration_lock.toml`. `migrate dev`
      + `migrate status` + `migrate diff` + FK tests di task 034.
      (Task 024 tidak membuat baseline kosong + tidak reset di task
      034; DB checks + safety tercatat.)
- [x] `npx prisma migrate dev` repeatable; `migrate deploy` untuk prod.
- [x] Tidak menyentuh tabel internal Supabase Auth.

## Verifikasi

Reset + migrate dev sukses; schema DB match `schema.prisma`.

## Keputusan & temuan (task 024)

- **Pipeline Migrate terverifikasi nyata** (Prisma 7.10.1; koneksi
  `DIRECT_URL` = session pooler :5432, §10.3.1):
  - `migrate status` → terhubung; sebelum migrasi: *"not managed by Prisma
    Migrate"*.
  - `migrate dev` → *"Already in sync"* (repeatable, tanpa perubahan).
  - `migrate deploy` → sukses (jalur produksi/Vercel, §10.3.2).
  - `migrate diff --from-config-datasource --to-schema` → *"empty
    migration"* = **database schema match `schema.prisma`**.
  - `migrate reset --force` → *"Database reset successful"*; lalu
    `migrate dev` in-sync + `migrate status` *"up to date"*.
- **Reset dijalankan dengan persetujuan eksplisit user** (checkpoint
  keselamatan AI Prisma): dampak dijelaskan persis (isi skema `public` —
  saat itu hanya `_prisma_migrations`, tanpa data aplikasi), user memilih
  *"Saya setuju reset sekarang"*. Pasca-reset dibuktikan: `auth` **27
  tabel**, `storage` 10, `realtime` 3, `vault` 1 — **semua utuh**; `public`
  hanya berisi `_prisma_migrations` (dibuat ulang Prisma).
- **Baseline ditunda ke task 034 (keputusan user):** `migrate dev
  --name baseline` ditolak Prisma (*"no schema change"*) karena `schema.prisma`
  memang masih kosong — model = task 034–036 (aturan §16.4: konfigurasi
  Prisma selesai sebelum fitur database). Membuat migration kosong secara
  manual ditolak sebagai tidak idiomatis. **Migration pertama (baseline
  berisi DDL nyata) dibuat bersama model pertama di task 034**; pipeline
  sendiri sudah lengkap siap memakainya.
- **Tabel internal Supabase Auth tidak disentuh** (§10.2.7): sebelum dan
  sesudah reset terverifikasi 27 tabel `auth` utuh; `prisma migrate`
  hanya mengelola skema `public` aplikasi.
- Catatan: `prisma/migrations/` akan dibuat otomatis Prisma saat migration
  pertama dibuat (task 034) — folder belum ada karena memang belum ada
  migration; `migration_lock.toml` (`provider = "postgresql"`) ikut
  dibuat Prisma, bukan ditulis manual.
