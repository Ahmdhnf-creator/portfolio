# Task 072 — Change Password (Password Lama Wajib) + Logout Perangkat Lain

- **Fase:** 6. Admin Shell & Settings
- **Bergantung pada:** 059, 071, 066
- **Spesifikasi PRD:** §6.8; §13

## Tujuan

Admin **mengubah password**; **memerlukan password lama**; **tidak
menyimpan password Prisma** (Supabase Auth); **perubahan password dapat
mengakhiri sesi di perangkat lain** (§6.8); feedback; tidak menambah.

## Kriteria penyelesaian

- [ ] Verify old password; update; invalidate other sessions; feedback.

## Verifikasi

§6.8; password lama salah ditolak; perangkat lain logout.
