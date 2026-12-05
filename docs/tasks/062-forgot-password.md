# Task 062 — Forgot Password + Reset via Email Link (Timed, Sekali Pakai)

- **Fase:** 5. Admin Auth
- **Bergantung pada:** 014, 058, 059
- **Spesifikasi PRD:** §7.3; §13 reset check; §10.2.9

## Tujuan

**Forgot password** reset via **tautan email**; **batas waktu**; **hanya
dapat digunakan sekali**; kirim **Resend**; Supabase Auth reset; **tidak
mengubah aturan ganti password §6.8** (perubahan password memerlukan
password lama — konteks berbeda; reset tidak butuh password lama tapi
link sekali-pakai); tidak menambah fitur.

## Kriteria penyelesaian

- [ ] Flow request + reset; expiry; single-use; invalidasi link.

## Verifikasi

§13 tautan email kedaluwarsa + sekali pakai.
