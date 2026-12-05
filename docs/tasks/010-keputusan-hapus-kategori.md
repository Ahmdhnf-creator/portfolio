# Task 010 — Keputusan: Perilaku Hapus Kategori/Subkategori yang Masih Dipakai

- **Fase:** 0. Technical Planning
- **Bergantung pada:** 002
- **Spesifikasi PRD:** §6.4 Pending Decision; §14 Fitur dan Perilaku; §12 Data integrity

## Tujuan

Menetapkan perilaku ketika admin menghapus **kategori utama** atau
**subkategori** yang masih digunakan project, termasuk apakah project harus
dipindahkan atau admin memilih kategori pengganti.

## Persyaratan & aturan dari PRD

- Perubahan kategori harus tercermin pada filter Works public (§6.4).
- Tidak mengubah fitur CRUD kategori.
- Data integrity konsisten (§12.3).

## Kriteria penyelesaian

- [ ] Aturan eksplisit ditetapkan (mis. tolak hapus sampai kosong / pindahkan
      otomatis / wajib pilih pengganti).
- [ ] Konsekuensi untuk skema Prisma (FK behavior) dicatat (task 016, 037).
- [ ] Keputusan dicatat; siap dikonsumsi task 084–087.

## Verifikasi

Skenario hapus-kategori-dipakai terdokumentasi + jalur UI ditetapkan.
