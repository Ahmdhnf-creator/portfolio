# Task 042 — Revalidation Otomatis Setelah Admin Ubah Konten

- **Fase:** 3. Data Access Publik
- **Bergantung pada:** 039, 040, 041
- **Spesifikasi PRD:** §12.3; §12.8; §5.3

## Tujuan

Setelah aksi admin (project/kategori create/update/delete/publish/archive/
featured), public website **revalidate** (Next.js `revalidatePath`/
`revalidateTag`); perubahan kategori tercermin filter (§6.4); konsistensi
(§12.3); feedback (§12.8); halaman Works published selalu akurat.

## Kriteria penyelesaian

- [ ] Trigger revalidation di semua mutation admin relevan.
- [ ] Tidak butuh restart; tidak butuh analytics.

## Verifikasi

Ubah status/project/kategori → public update tanpa reload manual penuh.
