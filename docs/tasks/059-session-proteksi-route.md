# Task 059 — Session Supabase Auth + Protect Route + Server Authorization

- **Fase:** 5. Admin Auth
- **Bergantung pada:** 014, 022, 039, 057
- **Spesifikasi PRD:** §7.4/7.5; §12.2; §13 admin tanpa auth ditolak; §10.2.6/7

## Tujuan

**Supabase Auth session**; **protect semua rute admin** server-side;
**pengunjung tanpa autentikasi tidak bisa akses dashboard**; **semua
endpoint pengelolaan data validasi hak akses di server** (§12.2);
Prisma operasi server-side; **tidak mengelola tabel internal auth Prisma**;
tidak mengekspos token secret client (§7.5); session/cookie proteksi
mengikuti task 014.

## Kriteria penyelesaian

- [ ] Middleware/server guard + per-endpoint authz (task 039).
- [ ] Single admin; no client secret; safe cookie/session.

## Verifikasi

Unauthenticated → redirect/403; tamper test; server checks.
