# Task 025 — i18n Plumbing Bahasa Indonesia + English

- **Fase:** 1. Scaffold
- **Bergantung pada:** 019, 006
- **Spesifikasi PRD:** §8; §4.1 language switch; §6.1

## Tujuan

Implementasi i18n **id + en**: routing locale, message files, **deteksi
bahasa browser** pengunjung pertama (id→id, en→en, lain→default English),
**persist pilihan manual**, preferensi tersimpan kunjungan berikutnya;
admin juga id/en + preferensi tersimpan (§6.1, §8); komponen pengalih bahasa.

## Persyaratan & aturan dari PRD

- Public wajib semua teks terjemahkan (§8); admin id/en.
- Browser non id/en → English.
- Tidak menambah bahasa lain.
- Semantik PRD (kata dialog dsb.) konsisten kedua bahasa.

## Kriteria penyelesaian

- [ ] Routing locale + message id/en; missing key fallback.
- [ ] Deteksi browser + persist + default EN + language switch.
- [ ] Komponen language switch dapat dipakai public + admin.

## Verifikasi

Simulasi browser id/en/lain; pilihan manual persist; semua key ada 2 versi.
