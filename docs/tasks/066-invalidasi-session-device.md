# Task 066 — Invalidasi Sesi + Integrasi Device Management

- **Fase:** 5. Admin Auth
- **Bergantung pada:** 014, 059, 073
- **Spesifikasi PRD:** §6.8; §6.9; §7.5; §12.2

## Tujuan

Mekanisme **invalidasi sesi**: logout perangkat (task 073), logout semua
perangkat lain, perubahan email/password bisa akhiri sesi di perangkat
lain (§6.8), logout (task 065); sinkron dengan device tracking; aman;
tidak memperluas hak akses; tidak mengubah spesifikasi.

## Kriteria penyelesaian

- [ ] Session invalidation flows; device records update; no client leak.

## Verifikasi

Sesi dicabut efektif; perangkat hilang akses.
