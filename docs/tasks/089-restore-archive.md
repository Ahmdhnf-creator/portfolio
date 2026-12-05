# Task 089 — Restore dari Archive + Pemilihan Status + Visibility

- **Fase:** 9. Archive
- **Bergantung pada:** 011, 079, 088, 074
- **Spesifikasi PRD:** §6.6; §13 restore check; task 011

## Tujuan

Admin **memulihkan project dari Archive**; **status hasil jelas** mengikuti
keputusan **task 011** (mis. Draft/Published; atau kembali status semula
bila diputuskan); tidak otomatis Published diam-diam; visibility update;
revalidate; feedback; server authz; **tidak menambah status**.

## Kriteria penyelesaian

- [ ] Restore + status rule task 011; sync; feedback.

## Verifikasi

§13 admin pulihkan dari Archive; status eksplisit.
