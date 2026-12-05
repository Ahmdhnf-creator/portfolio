# Task 006 — Keputusan: Tagline Footer + Teks Final Semua Halaman

- **Fase:** 0. Technical Planning
- **Bergantung pada:** 002
- **Spesifikasi PRD:** §5.5 Tagline Pending Decision; §14 Konten; §8 semua teks wajib diterjemahkan

## Tujuan

Menetapkan **tagline footer final** dan **teks final seluruh halaman**
(Home, About, Works, Contact, navbar, tombol, footer, pesan dialog) dalam
Bahasa Indonesia dan English.

## Persyaratan & aturan dari PRD

- Semua teks public wajib tersedia id + en (§8).
- Hero nama "Hanif Abqari", posisi "Creative Designer & Developer", CTA
  "Explore My Work" + "Get in Touch" (nilai PRD; terjemahan id/en mengikuti
  keputusan i18n tetap harus punya versi kedua bahasa — cek konsistensi).
- Dialog delete logout wording dari PRD §6.3/§6.7 tetap apa adanya.

## Kriteria penyelesaian

- [x] Tagline footer final id + en. (Template; `en` draft saya.)
- [x] Kopy final semua halaman id + en disusun (tabel i18n siap). (Template.)
- [x] Tidak mengubah kata-kata dialog yang sudah ditetapkan PRD.

## Template / Draft (bukan data final — isi `[...]`, jangan mengarang)

> Status: **TEMPLATE**. String yang **sudah ditetapkan PRD dipertahankan
> persis** (nama, posisi, CTA, label, kata dialog id; lihat catatan i18n).
> Yang `[...]` diisi Anda. `en` = draft terjemahan saya untuk dikoreksi.
> **Tidak ada teks hardcoded satu bahasa.**

### Tagline footer

- id: `[...]`  _contoh bentuk: "Creative Designer & Developer."_
- en (draft): `[...]`

### Tabel kopy id / en

| Bagian | id | en (draft) |
|---|---|---|
| Nama | Hanif Abqari | Hanif Abqari |
| Posisi | Creative Designer & Developer | Creative Designer & Developer |
| Navbar | Home / About / Works / Contact | Home / About / Works / Contact |
| Download CV | Download CV | Download CV |
| Hero CTA 1 | Explore My Work | Explore My Work |
| Hero CTA 2 | Get in Touch | Get in Touch |
| About intro | `[...]` | `[...]` |
| About Preview CTA | `[...]` | `[...]` |
| Expertise bidang | Graphic Design / UI/UX Design / Web Development / App Development | Graphic Design / UI/UX Design / Web Development / App Development |
| Featured Works judul | `[...]` | `[...]` |
| Label Featured/Highlight | Featured | Featured |
| Contact judul | `[...]` | `[...]` |
| Works judul | `[...]` | `[...]` |
| Filter label | `[...]` | `[...]` |
| Footer links | Home / About / Works / Contact | Home / About / Works / Contact |
| Copyright | © `[...]` Hanif Abqari. `[...]` | © `[...]` Hanif Abqari. `[...]` |
| 404 | `[...]` | `[...]` |
| Hapus Project? | **Hapus Project?** | `[...]` (en; makna sama) |
| Apakah kamu yakin ingin menghapus project ini? | **Apakah kamu yakin ingin menghapus project ini?** | `[...]` |
| Batal / Hapus | **Batal** / **Hapus** | `[...]` / `[...]` |
| Keluar dari Dashboard? | **Keluar dari Dashboard?** | `[...]` |
| Apakah kamu yakin ingin keluar dari Dashboard Admin? | **Apakah kamu yakin ingin keluar dari Dashboard Admin?** | `[...]` |
| Batal / Logout | **Batal** / **Logout** | `[...]` / `[...]` |

### Catatan kata dialog PRD (jangan diubah semantik)

- Hapus Project? / Apakah kamu yakin ingin menghapus project ini? / Batal + Hapus (§6.3).
- Keluar dari Dashboard? / Apakah kamu yakin ingin keluar dari Dashboard Admin? / Batal + Logout (§6.7).
- Versi `en` menerjemahkan tetapi **tidak mengubah makna**; kata id PRD tetap.

## Verifikasi

Tabel konten id/en lengkap; siap dijadikan message files i18n (task 025, 093).
