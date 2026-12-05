# Task 033 — Script Verifikasi (lint + typecheck + test + build + prisma validate)

- **Fase:** 1. Scaffold
- **Bergantung pada:** 020, 023, 024
- **Spesifikasi PRD:** §12.9; task 020

## Tujuan

Satu perintah verifikasi (mis. `npm run verify`): lint + typecheck +
test + build + `prisma validate` + `prisma generate`; test runner siap
(unit/integration) untuk task testing nanti; CI-ready.

## Kriteria penyelesaian

- [ ] `npm run verify` hijau baseline.
- [ ] Tidak ada shortcut (test tidak menonaktifkan assertion).

## Verifikasi

`npm run verify` exit 0.
