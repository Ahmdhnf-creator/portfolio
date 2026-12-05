# Task 093 — i18n Completeness Check (Public + Admin)

- **Fase:** 10. Security & Quality Hardening
- **Bergantung pada:** 025, 055, 068
- **Spesifikasi PRD:** §8; §13; §6.1

## Tujuan

Cek seluruh teks **id + en** public + admin; tidak ada string hardcoded
satu bahasa; kata dialog PRD tetap; **deteksi browser + default EN +
persist** benar; **konten project**: konsistensi keputusan task 055
(konten diisi admin; UI dua bahasa; tidak menambah field tanpa keputusan);
tidak menambah bahasa.

## Kriteria penyelesaian

- [ ] Scan keys kedua message set; lengkap; render check.

## Verifikasi

§8; no missing keys; switch + persist; §13.
