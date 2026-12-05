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

- [x] Aturan eksplisit ditetapkan (mis. tolak hapus sampai kosong / pindahkan
      otomatis / wajib pilih pengganti). (Ruling di bawah.)
- [x] Konsekuensi untuk skema Prisma (FK behavior) dicatat (task 016, 037).
- [x] Keputusan dicatat; siap dikonsumsi task 084–087.

## Keputusan (Ruling)

**Tolak hapus kategori utama / subkategori yang masih dipakai project,
sampai kosong.** Admin harus **memindahkan project** ke kategori/
subkategori lain (§6.4 pindahkan subkategori; task 086) atau
**memindahkan project ke kategori lain** secara eksplisit; admin dapat
memilih kategori pengganti sebelum hapus. Sistem **tidak** otomatis
menghapus project, **tidak** otomatis memindah tanpa aksi admin, dan
**tidak** meninggalkan project tanpa kategori.

- **Kategori utama yang masih punya subkategori/project:** tolak hapus
  sampai subkategori dipindahkan/kosong + project dipindahkan.
- **Subkategori yang masih dipakai project:** tolak hapus sampai project
  dipindahkan.
- Jika kategori dikosongkan, hapus diizinkan; perubahan tercermin filter
  Works public (§6.4 + revalidate task 042).

## Konsekuensi skema Prisma

- FK **`Restrict`/`NoAction`** pada relasi project→kategori/subkategori
  (tolak hapus kalau masih dipakai di level DB juga); **tidak `Cascade`**.
- Tidak `SetNull` karena kategori wajib; admin harus memindahkan dulu.
- Konsisten §12.3 + task 016/037/084–087.

## Ruling (executing-plans)

PRD §6.4 meninggalkan pending ini; opsi PRD sendiri menyebut "project
harus dipindahkan atau admin memilih pengganti". Ruling memilih **tolak
hapus sampai kosong + pindahkan eksplisit** sebagai default paling aman
untuk data integrity; tidak mengubah fitur CRUD; tidak menambah otomasi
tanpa persetujuan. **Biaya jika salah:** pemilik lebih suka auto-move +
pilih pengganti; perubahan di lapisan service + UI, skema tetap aman
(Restrict bisa dilonggarkan); rendah.

## Verifikasi

Skenario hapus-kategori-dipakai terdokumentasi + jalur UI ditetapkan.
