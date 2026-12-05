# Task 013 — Keputusan: Strategi Optimasi Gambar & Performa

- **Fase:** 0. Technical Planning
- **Bergantung pada:** 002
- **Spesifikasi PRD:** §12.6 Performance; §14 "Strategi optimasi gambar dan performa"; §6.5; §5.3

## Tujuan

Menetapkan strategi optimasi gambar (sizes, format, compression, lazy-load,
placeholder, `next/image`) dan performa, tetap menghormati batas upload
JPG/JPEG/PNG/WebP ≤10MB, satu gambar utama, rasio fleksibel, modal tanpa crop.

## Persyaratan & aturan dari PRD

- Tidak mengubah aturan upload §6.5.
- Tidak mengubah tampilan rasio (kartu fleksibel; modal asli).
- Batas ukuran upload ≤10MB tetap; optimasi output terpisah dari batas input.

## Kriteria penyelesaian

- [ ] Strategi optimasi ditetapkan + angka konkret (widths, quality, format).
- [ ] Pendekatan upload storage (direct vs server route) ditetapkan
      (dengan catatan batas body Vercel, lihat risiko).
- [ ] Keputusan dicatat; siap dikonsumsi task 081, 082, 098.

## Verifikasi

Dokumen strategi ada; tidak bertentangan dengan §5.3/§6.5.
