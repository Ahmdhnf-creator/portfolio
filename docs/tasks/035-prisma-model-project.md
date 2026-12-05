# Task 035 — Prisma Model Project + Status + Featured + Thumbnail + Ordering + Migration

- **Fase:** 2. Skema Database Prisma
- **Bergantung pada:** 011, 016, 024, 034
- **Spesifikasi PRD:** §5.3; §6.2; §6.3; §6.5; §12.3

## Tujuan

Model Prisma **Project**: judul, kategori utama + subkategori, **thumbnail
satu gambar utama**, deskripsi singkat, **status enum Draft/Published/
Archived** (+ Deleted permanen lewat hapus), **featured** + ordering,
timestamps; form awal PRD (Project Title, Category, Thumbnail, Description;
§6.2) + subkategori (§5.3); **tidak** menyimpan tahun/tools/live URL/GitHub
karena tidak ditampilkan (§5.3); tidak menambah field produk.

## Persyaratan & aturan dari PRD

- Satu gambar utama per project (§5.3/§6.5); gambar sama kartu + modal.
- Featured ≤3 ditegakkan aplikasi (§6.2) + konsisten (§12.3).
- Ordering: featured dulu, non-featured terbaru (§5.3); guard di server.
- Data keputusan task 011 (simpan status sebelum archive bila perlu).

## Kriteria penyelesaian

- [ ] Model + enum + relasi kategori + constraint + index; migration.
- [ ] Kontrak field konsisten task 016.

## Verifikasi

CRUD dasar via Prisma Client; ordering query sesuai.
