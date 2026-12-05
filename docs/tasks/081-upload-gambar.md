# Task 081 — Admin: Upload / Ganti Gambar (Validasi + Supabase Storage)

- **Fase:** 7. Admin Projects
- **Bergantung pada:** 013, 022, 074, 015
- **Spesifikasi PRD:** §6.5; §10.2.8; §12.6

## Tujuan

Upload gambar **langsung dari perangkat admin**; **format JPG/JPEG/PNG/
WebP**; **maks 10 MB**; **satu gambar utama per project**; **ganti gambar**;
**tolak format tak didukung / >10MB + notifikasi**; simpan **Supabase
Storage** (§10.2.8); pendekatan upload task 013 (direct vs server; batas
body Vercel); **gambar sama kartu + modal**; rasio fleksibel + modal
no-crop; **tidak mengubah spesifikasi**; server validasi ulang.

## Kriteria penyelesaian

- [ ] Validasi client + server; storage; URL simpan Prisma; replace; notify.

## Verifikasi

§13 upload/ganti sesuai batas; format & ukuran test.
