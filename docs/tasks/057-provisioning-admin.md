# Task 057 — Provisioning Single Admin + Profil Admin

- **Fase:** 5. Admin Auth
- **Bergantung pada:** 022, 036, 039, 014
- **Spesifikasi PRD:** §3.2; §7.1; §15.2

## Tujuan

Provisioning **satu akun admin** (Supabase Auth user email+password);
baris profil Admin Prisma terkait auth uid; **tidak ada registrasi
pengunjung**; tidak ada registrasi admin publik; tidak multi-user.

## Kriteria penyelesaian

- [ ] Admin account terbuat; profil linked; verify login.
- [ ] Tidak ada route registrasi.

## Verifikasi

Hanya satu admin; login email+password.
