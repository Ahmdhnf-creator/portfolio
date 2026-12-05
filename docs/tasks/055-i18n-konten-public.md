# Task 055 — i18n Konten Publik id + en Lengkap

- **Fase:** 4. Public Website
- **Bergantung pada:** 006, 025, 043–054
- **Spesifikasi PRD:** §8 semua teks wajib diterjemahkan; §13

## Tujuan

Semua teks public tersedia **id + en**: navbar, judul, deskripsi, tombol,
info project, seluruh konten halaman, footer, dialog; konten project
itu sendiri (judul/deskripsi project) — **keputusan bahasa konten project
dicatat** (PRD mensyaratkan teks UI dua bahasa; konten project diisi admin;
tidak menambah field tanpa keputusan — lihat task 035; jika konten project
tidak dua bahasa, tetap UI dua bahasa + konten apa adanya; konsistensi
dengan task 093). Tidak ada teks hardcoded satu bahasa.

## Kriteria penyelesaian

- [ ] Message id/en lengkap; switch; persist; default; §8.
- [ ] Tidak ada string UI hardcoded satu bahasa.

## Verifikasi

Scan i18n keys; render kedua bahasa; §13.
