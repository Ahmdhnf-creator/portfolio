# Task 009 — Keputusan: Detail Halaman 404

- **Fase:** 0. Technical Planning
- **Bergantung pada:** 002
- **Spesifikasi PRD:** §14 Pending Decisions "Detail halaman 404"; §12 Reliability

## Tujuan

Menetapkan detail halaman **404** (konten id/en, komponen, tautan kembali)
konsisten dengan gaya Clean & Elegant §9.1.

## Persyaratan & aturan dari PRD

- Tidak menambah fitur baru; halaman 404 hanya untuk rute tidak ditemukan.
- i18n id/en penuh.

## Kriteria penyelesaian

- [x] Konten final 404 id + en (judul, pesan, CTA kembali ke Home / Works).
      (Draft saya; boleh dikoreksi.)
- [x] Keputusan dicatat; siap dikonsumsi task 030.

## Keputusan

Halaman **404** standar, gaya Clean & Elegant §9.1, **i18n id/en**,
**tidak menambah fitur**, **tidak ada fakta diarang**. Komponen:
`app/not-found.tsx` (App Router). Tautan kembali ke **Home** + **Works**.
Teks `[...]` boleh diganti pemilik (bukan konten yang butuh data user).

### Konten id

```
Judul: Halaman tidak ditemukan
Pesan: Halaman yang Anda cari tidak ada atau sudah dipindahkan.
CTA 1: Kembali ke Beranda       -> Home
CTA 2: Lihat Karya              -> Works
```

### Konten en (draft)

```
Title: Page not found
Message: The page you're looking for doesn't exist or has been moved.
CTA 1: Back to Home             -> Home
CTA 2: View Works               -> Works
```

## Ruling (executing-plans)

PRD hanya meninggalkan "Detail halaman 404" terbuka (§14); tidak ada
konten spesifik. Ruling: 404 minimal + aman + aksesibel; CTA kembali ke
Home + Works; i18n; tidak menambah fitur. **Biaya jika salah:** pemilik
mengubah kopy; mudah disesuaikan, tidak mematahkan struktur task 030.

## Verifikasi

Rute tidak dikenal merender 404 dengan konten yang diputuskan.
