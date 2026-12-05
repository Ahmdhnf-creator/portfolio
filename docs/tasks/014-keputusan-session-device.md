# Task 014 — Keputusan: Detail Session & Device Management (Supabase Auth)

- **Fase:** 0. Technical Planning
- **Bergantung pada:** 002
- **Spesifikasi PRD:** §7.5; §6.9 Device Management; §7.1; §14 "Authentication/session implementation"; §14 teknologi sisa

## Tujuan

Menetapkan implementasi session & device management di atas **Supabase Auth**:
proteksi session/cookie, invalidasi sesi, strategi tracking perangkat
(nama perangkat, browser, OS, IP, perkiraan lokasi jika tersedia, waktu login
terakhir, status aktif), dan integrasi notifikasi Resend.

## Persyaratan & aturan dari PRD

- Jangan ganti Supabase Auth; Prisma tidak mengelola tabel internal auth (§10.2.7).
- Remember Me ≤30 hari (§7.1); invalidasi sesi saat logout perangkat,
  ganti email/password, logout-all (§6.8); aksi logout 1/semua lain (§6.9).
- Tidak mengekspos kredensial/token rahasia ke client (§7.5).

## Kriteria penyelesaian

- [ ] Keputusan session/cookie + invalidasi ditetapkan.
- [ ] Sumber data device tracking ditetapkan + bagaimana disimpan (tabel app
      Prisma terpisah; bukan tabel auth internal).
- [ ] Keputusan dicatat; siap dikonsumsi task 059–066, 071–073.

## Verifikasi

Terdokumentasi; konsisten dengan Supabase Auth + Prisma boundaries §10.
