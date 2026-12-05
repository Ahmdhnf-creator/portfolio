# Task 090 — Server-Side Authorization Audit Semua Endpoint Admin

- **Fase:** 10. Security & Quality Hardening
- **Bergantung pada:** 059, 039
- **Spesifikasi PRD:** §12.2; §7.5; §13 admin tanpa auth ditolak

## Tujuan

Audit: **pengunjung tanpa autentikasi tidak bisa akses dashboard**;
**semua endpoint pengelolaan data validasi hak akses di server** (bukan
hanya UI/middleware); single admin; **tidak mengekspos kredensial/token
secret ke client**; tidak memperluas akses; Prisma server-only.

## Kriteria penyelesaian

- [ ] Checklist semua route/action/Route Handler; negative tests.
- [ ] No client secret; no Prisma client bundle.

## Verifikasi

Unauth + tamper tests; review checklist.
