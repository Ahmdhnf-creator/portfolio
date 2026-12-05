# Task 036 — Prisma Model Admin Profile + Preferensi (tema/bahasa) + Relasi Auth UID

- **Fase:** 2. Skema Database Prisma
- **Bergantung pada:** 014, 016, 024
- **Spesifikasi PRD:** §3.2; §6.1; §6.8; §8; §10.2.6/7; §15.2

## Tujuan

Model **Admin** (profil app) terpisah dari tabel internal Supabase Auth:
relasi ke auth uid; **nama**, **email**, **foto profil**, **preferensi
tema** (light/dark tersimpan), **preferensi bahasa** (id/en tersimpan);
satu akun admin (§15.2); Prisma **tidak** mengelola tabel internal auth (§10.2.7).

## Persyaratan & aturan dari PRD

- Profil admin: ubah nama/email/foto/password — password ditangani
  Supabase Auth, bukan disimpan Prisma; tidak menyimpan password.
- Email baru verifikasi; perubahan email/password bisa akhiri sesi lain (§6.8).
- Tidak multi-user.

## Kriteria penyelesaian

- [ ] Model + field + constraint; migration; tidak ada kolom password.
- [ ] Relasi uid auth; boundary Prisma vs Supabase Auth jelas (task 014).

## Verifikasi

Profil + preferensi persist; tidak ada tabel auth internal disentuh Prisma.
