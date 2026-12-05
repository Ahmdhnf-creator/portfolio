# Task 003 — Keputusan: Education & Experience di About

- **Fase:** 0. Technical Planning
- **Bergantung pada:** 002
- **Spesifikasi PRD:** §5.2 Pending Decision; §14 Konten dan Profil

## Tujuan

Memutuskan apakah bagian **Education** dan **Experience** ditampilkan di
halaman About, tanpa mengubah bagian yang sudah disepakati (Personal
Introduction, Skills & Expertise, Tools & Technologies, foto portrait).

## Persyaratan & aturan dari PRD

- Bagian minimal About sudah ditetapkan; Education/Experience opsional tambahan.
- Konten profil statis diubah lewat kode (§15.4).

## Kriteria penyelesaian

- [x] Keputusan eksplisit: tampil atau tidak.
- [x] Jika tampil: daftar isi final Education + Experience (id/en) disediakan.
      (N/A — diputuskan tidak tampil di v1.)
- [x] Keputusan dicatat di dokumen Technical Planning (task 015).

## Keputusan

**Education dan Experience TIDAK ditampilkan di halaman About pada versi
pertama.** Halaman About tetap memuat empat bagian wajib PRD §5.2:
Personal Introduction, Skills & Expertise, Tools & Technologies, foto
portrait — tidak ada pengurangan.

## Ruling (executing-plans)

- Keputusan diambil saya sebagai rekomendasi perencanaan karena PRD
  meninggalkannya terbuka (§5.2/§14) dan tidak mewajibkan bagian ini.
- **Tidak ada konten Education/Experience yang diarang**; pemilik bisa
  membalik keputusan dan menambahkan bagian + data kapan saja.
- **Biaya jika salah:** pemilik menginginkan bagian ini tampil; menambahkannya
  kelak adalah penambahan aditif, tidak mengubah bagian wajib — risiko
  rendah, bisa ditambah tanpa mematahkan struktur task 049.

## Verifikasi

Terdokumentasi; konsisten dengan task 049 (Halaman About).
