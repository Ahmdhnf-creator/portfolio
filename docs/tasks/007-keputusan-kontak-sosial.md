# Task 007 — Keputusan: Info Kontak & Tautan Sosial Final

- **Fase:** 0. Technical Planning
- **Bergantung pada:** 002
- **Spesifikasi PRD:** §5.4 Contact; §5.5 Footer; §14 Konten; §5.1 Contact section

## Tujuan

Menetapkan informasi kontak final: **Email, WhatsApp, Instagram, GitHub,
LinkedIn** (tautan & nilai final), digunakan di halaman Contact, Contact
section Home, dan ikon sosial Footer. Halaman Contact sederhana, **tanpa form**.

## Persyaratan & aturan dari PRD

- Tidak menambah kanal lain; tidak menambah fitur form kontak.
- Konten statis diubah lewat kode (§15.4).

## Kriteria penyelesaian

- [x] Nilai final tiap kanal ditetapkan (atau eksplisit ditandai kosong +
      disembunyikan — tidak boleh tautan rusak). (Template; isi `[...]`.)
- [x] Keputusan dicatat; siap dikonsumsi task 050 + footer 029.

## Template / Draft (bukan data final — isi `[...]`, jangan mengarang)

> Status: **TEMPLATE**. **Tidak ada nilai palsu.** Kanal hanya yang
> ditetapkan PRD; kanal kosong disembunyikan (tidak tautan rusak);
> halaman Contact **tanpa form**; tidak menambah kanal lain.

```yaml
kontak:
  email: "[...]"            # mis. hanif@example.com  | kosong -> sembunyikan
  whatsapp: "[...]"         # mis. +62 812-3456-7890  | kosong -> sembunyikan
  instagram: "[...]"        # mis. https://instagram.com/user | kosong
  github: "[...]"           # mis. https://github.com/user     | kosong
  linkedin: "[...]"         # mis. https://linkedin.com/in/user | kosong
```

Aturan: tiap kanal kosong -> tidak ditampilkan; semua teks id + en;
tautan diverifikasi tidak rusak.

## Verifikasi

Semua tautan diverifikasi mengarah ke tujuan yang benar.
