# Task 008 — Keputusan: File CV Final + Foto Portrait Final

- **Fase:** 0. Technical Planning
- **Bergantung pada:** 002
- **Spesifikasi PRD:** §4.1 Navbar Download CV; §5.1 Hero foto portrait natural; §5.2; §14 Konten

## Tujuan

Menyediakan **file CV final** (untuk tombol Download CV di navbar) dan
**foto portrait final** (hero Typography Focus + halaman About; foto portrait
natural).

## Persyaratan & aturan dari PRD

- CV hanya diunduh; tidak ada fitur lain.
- Foto portrait final tersedia dalam rasio yang mendukung hero + About.
- Tidak mengubah spesifikasi visual §9.1.

## Kriteria penyelesaian

- [x] File CV final + format + lokasi simpan ditentukan. (Template; isi `[...]`.)
- [x] Foto portrait final + versi optimasi ditentukan (lihat task 013). (Template.)
- [x] Link Download CV siap dikonsumsi task 028.

## Template / Draft (bukan aset final — isi `[...]`, jangan mengarang)

> Status: **TEMPLATE**. File/aset nyata wajib disediakan pemilik; saya
> tidak membuat CV/foto palsu. CV hanya diunduh (tombol Download CV
> navbar); foto portrait natural + hero Typography Focus; tidak mengubah §9.1.

### CV

```yaml
cv:
  file: "[...]"        # path/lokasi simpan; mis. public/assets/cv/cv-hanif.pdf
  format: "[...]"      # mis. PDF (direkomendasikan) | DOCX
  download_name: "[...]"  # mis. Hanif-Abqari-CV.pdf
```

### Foto portrait

```yaml
portrait:
  file: "[...]"        # path/lokasi simpan; mis. public/assets/portrait.jpg
  format: "[...]"      # JPG/PNG/WebP (foto asli, bukan proyek gambar)
  variants: "[...]"    # versi optimasi; lihat task 013 (sizes/quality)
```

Butuh dua kali pakai: **Hero** (Home) + **About**; natural portrait.

## Verifikasi

File ada; link CV bisa diunduh; foto tampil di hero + About.
