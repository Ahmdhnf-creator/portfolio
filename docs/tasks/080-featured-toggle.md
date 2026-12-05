# Task 080 — Admin: Featured Toggle + Maks 3 + Lepas Slot

- **Fase:** 7. Admin Projects
- **Bergantung pada:** 035, 037, 074
- **Spesifikasi PRD:** §5.1.4; §6.2; §13

## Tujuan

Admin **mengatur Featured**; **maksimal tiga project Featured**; jika sudah
3, sistem **mencegah** menetapkan Featured tambahan **sampai salah satu
dilepas**; guard di **server** (race-safe); ordering task 053; hanya
project Published relevan; tidak menambah; feedback.

## Kriteria penyelesaian

- [ ] Toggle + enforce max3 server; error message; release slot.

## Verifikasi

§13; attempt ke-4 ditolak; setelah unset bisa set.
