# Task 039 — Prisma Client Server-Only + Repository Layer

- **Fase:** 2. Skema Database Prisma
- **Bergantung pada:** 023, 016
- **Spesifikasi PRD:** §10.2.4; §10.3.3; §12.2

## Tujuan

Lapisan **repository/service** di server menggunakan Prisma Client
(server-only, tidak pernah di client; §10.2.4/§12.2); singleton (§10.3.3);
kontrak konsumsi oleh Server Components/Actions/Route Handlers (task 016);
**server-side authorization** dipanggil di lapisan ini untuk aksi admin
(§12.2, §7.5).

## Kriteria penyelesaian

- [ ] Repository per domain; tidak ada Prisma di client bundle.
- [ ] Authorization check server-side (bukan hanya UI).

## Verifikasi

Build tidak bocorkan client; endpoint admin butuh auth server-side.
