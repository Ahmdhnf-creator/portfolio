# Task 071 — Profil Settings: Nama + Email (Verifikasi) + Foto Profil

- **Fase:** 6. Admin Shell & Settings
- **Bergantung pada:** 036, 059, 022
- **Spesifikasi PRD:** §6.8; §13

## Tujuan

Admin ubah **nama admin**, **email**, **foto profil**; **email baru harus
diverifikasi**; **perubahan email atau password dapat mengakhiri sesi di
perangkat lain** (§6.8 + task 066); foto profil admin (Supabase Storage
atau lokasi yang diputuskan task 015; **bukan** sistem foto project);
tidak mengubah aturan lain.

## Kriteria penyelesaian

- [ ] Update profile + email verification flow + photo.
- [ ] Session invalidation trigger.

## Verifikasi

§13 profil; email verify; other sessions ended.
