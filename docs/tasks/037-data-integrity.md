# Task 037 — Integritas Data + Index + Constraint + Aturan Delete + Guard Featured

- **Fase:** 2. Skema Database Prisma
- **Bergantung pada:** 010, 016, 034, 035
- **Spesifikasi PRD:** §12.3; §6.2; §6.4; §12.8

## Tujuan

Constraint integritas (FK, unique, not-null, check bila perlu), index
(query public filters/ordering), **FK behavior** mengikuti task 010,
**guard featured ≤3**, konsistensi perubahan project/kategori (§12.3),
aksi penting feedback (§12.8).

## Kriteria penyelesaian

- [ ] Constraint + index + migration.
- [ ] Featured max-3 aman di server (race-safe; jangan hanya UI).
- [ ] Aturan hapus kategori mengikuti task 010 + tidak meninggalkan
      project tanpa kategori secara tidak sengaja.

## Verifikasi

Test konkurensi featured; test hapus kategori skenario task 010.
