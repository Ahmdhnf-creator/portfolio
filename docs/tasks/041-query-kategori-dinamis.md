# Task 041 — Query Service Kategori Dinamis + Cache/Revalidation

- **Fase:** 3. Data Access Publik
- **Bergantung pada:** 034, 039, 010
- **Spesifikasi PRD:** §5.3; §6.4; §12.7

## Tujuan

Kategori + subkategori **dinamis dari DB**, tidak hardcoded; filter Works
mengikuti perubahan kategori (§6.4); caching + **revalidation** saat admin
ubah kategori/project (task 042).

## Kriteria penyelesaian

- [ ] Query kategori aktif + subkategori; sumber tunggal.
- [ ] Tidak ada daftar statis di kode.

## Verifikasi

Tambah/ubah/hapus kategori admin → filter public update.
