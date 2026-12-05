# Task 034 — Prisma Model Category + SubCategory + Relasi + Migration

- **Fase:** 2. Skema Database Prisma
- **Bergantung pada:** 010, 016, 024
- **Spesifikasi PRD:** §5.3 kategori tidak hardcoded; §6.4; §12.3/7

## Tujuan

Model Prisma **Category** (kategori utama) + **SubCategory** (subkategori),
relasi parent, CRUD-ready, FK behavior mengikuti task 010; migration;
**tidak hardcoded** — kategori dinamis admin (§5.3, §12.7).

## Persyaratan & aturan dari PRD

- Empat kategori utama awal (Graphic Design, UI/UX Design, Web Development,
  App Development) **seed**, bukan hardcoded; admin bisa ubah/hapus/tambah.
- Subkategori contoh awal PRD (§5.3) seed; admin-managed.
- Subkategori bisa dipindah kategori (§6.4).

## Kriteria penyelesaian

- [ ] Model + relasi + constraint + index; migration.
- [ ] Nama field konsisten dengan kontrak task 016.

## Verifikasi

`migrate dev` sukses; relasi bisa query; integritas FK berlaku.
