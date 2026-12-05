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

- [x] Strategi optimasi ditetapkan + angka konkret (widths, quality, format).
- [x] Pendekatan upload storage (direct vs server route) ditetapkan
      (dengan catatan batas body Vercel, lihat risiko).
- [x] Keputusan dicatat; siap dikonsumsi task 081, 082, 098.

## Keputusan (Ruling) — angka konkret

**Batas input (tidak diubah, PRD §6.5):** format **JPG/JPEG/PNG/WebP**;
**maks 10 MB**; **satu gambar utama**; server validasi ulang type + size
(+ magic bytes ideal); tolak + notifikasi. **Optimasi output terpisah dari
batas input.**

**Optimasi output (tidak menambah teknologi; pakai `next/image` bawaan
Next.js; tidak menambah sharp eksplisit):**
- Komponen `next/image`; **lazy-loading** default; `sizes` responsif.
- **Lebar responsif** render: 320/640/768/1024/1280/1600; kartu `sizes`
  sesuai grid; **modal** `sizes="(max-width: 768px) 100vw, 800px"`.
- **Kualitas ~75–80**; output **WebP** (Next.js otomatis; AVIF opsional
  bila didukung — tetap built-in).
- **Placeholder blur** (dominant/blurDataURL) bila mudah; **tidak** menambah lib.
- **Rasio:** kartu **fleksibel** (tidak paksa rasio); **modal rasio asli,
  tidak dicrop** (§5.3/§6.5); `object-fit` hati-hati; gambar sama kartu+modal.
- **Sumber disimpan** original di **Supabase Storage**; URL simpan Prisma;
  optimasi saat render oleh `next/image` (bukan memproses ulang file).
- **CV/foto portrait/ikon** ter-optimasi (portrait task 008; icon task 005);
  ini hanya gambar **project** + aset UI, tidak mengubah spesifikasi.
- **Performa umum:** hindari layout shift (dimensi/width-height), lazy,
  tidak load gambar tak terpakai; **tidak** menambah analytics.

**Pendekatan upload storage: server route handler + validasi + simpan ke
Supabase Storage.** Upload dari perangkat admin ke endpoint server
(task 081); server memvalidasi format + ≤10MB lalu menyimpan ke Supabase
Storage (§10.2.8). **Catatan batas body Vercel:** body upload serverless
terbatas; kalau batas platform <10MB, fallback **direct upload ke Supabase
Storage** (URL signed/upload) + validasi server; **tidak** menaikkan batas
PRD 10MB. Detail ditutup task 081; **tidak menambah teknologi.**

## Ruling (executing-plans)

PRD §14 hanya membuka "strategi optimasi gambar & performa"; angka tidak
ditetapkan. Ruling memilih `next/image` built-in + nilai konkret + server
route upload + direct fallback, **tanpa teknologi baru**. **Biaya jika
salah:** perlu tuning kualitas/sizes; rendah.

## Verifikasi

Dokumen strategi ada; tidak bertentangan dengan §5.3/§6.5.
