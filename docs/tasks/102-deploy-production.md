# Task 102 — Deploy Production + Verifikasi Akhir + Portfolio 100%

- **Fase:** 11. Konten Final, Pengujian, Rilis
- **Bergantung pada:** 101
- **Spesifikasi PRD:** §14 hosting diputuskan (Vercel); §10.1; §10.4; §16.7; §13

## Tujuan

Deploy **production Vercel**; env produksi (§10.4, tanpa secret di repo);
`prisma migrate deploy` (task 018/024); **domain final** (belum ditetapkan
PRD → keputusan pemilik; bukan menambah fitur); built-in logging (task
098); smoke test production; **pengujian acceptance criteria §13 selesai
sebelum deployment**; portfolio **100%** sesuai PRD; **tidak menambah
fitur**.

## Kriteria penyelesaian

- [ ] Build + migrate + deploy production hijau.
- [ ] Domain final ter-set (atau URL Vercel bila domain ditunda eksplisit).
- [ ] Smoke test; §13 re-verify production.
- [ ] Portfolio siap pakai 100%.

## Verifikasi

Production live; §13 production; rollback path.
