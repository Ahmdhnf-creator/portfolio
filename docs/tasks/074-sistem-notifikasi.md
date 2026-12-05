# Task 074 — Sistem Notifikasi/Feedback (sukses/gagal semua aksi admin)

- **Fase:** 6. Admin Shell & Settings
- **Bergantung pada:** 012, 026, 033
- **Spesifikasi PRD:** §12.8; §14 detail notifikasi; §6.3; §6.7

## Tujuan

Pola **notifikasi sukses/gagal** konsisten untuk seluruh aksi admin
(create/update/delete/publish/archive/restore/kategori/akun) mengikuti
keputusan task 012; **aksi penting memberi umpan balik jelas** (§12.8);
dialog konfirmasi tetap; i18n; tidak menambah fitur.

## Kriteria penyelesaian

- [ ] Toast/message + wording; error handling; siap dipakai task 075+.

## Verifikasi

Setiap mutation feedback; §12.8.
