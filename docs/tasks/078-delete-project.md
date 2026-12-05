# Task 078 — Admin: Delete Project + Dialog Konfirmasi

- **Fase:** 7. Admin Projects
- **Bergantung pada:** 026, 074
- **Spesifikasi PRD:** §6.3; §13; §12.8

## Tujuan

Admin **menghapus project**; **status Deleted dihapus secara permanen**;
dialog konfirmasi **persis**: Judul **"Hapus Project?"**; Pesan **"Apakah
kamu yakin ingin menghapus project ini?"**; Tombol **Batal** + **Hapus**;
**tidak bisa di-undo**; hapus gambar storage terkait mengikuti task 015;
feedback; revalidate; server authz.

## Kriteria penyelesaian

- [ ] ConfirmDialog wording; hard delete; featured slot dibebaskan; revalidate.

## Verifikasi

§13 dialog konfirmasi; §6.3 Deleted permanen.
