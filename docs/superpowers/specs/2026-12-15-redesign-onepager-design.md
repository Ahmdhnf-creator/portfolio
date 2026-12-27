# Redesign: One-Page Portfolio (Design Owner Implementation)

Tanggal: 2026-12-15
Status: menunggu persetujuan pemilik
Sumber desain: `docs/design/` (18 file: `Tampilan keseluruhan.png` = peta utuh, potongan section, foto, logo, tombol, ikon panah)

## Intent / Why

Pemilik sudah memiliki desain visual final dan ingin seluruh tampilan publik
diimplementasikan sesuai desain itu, sekaligus merevisi seluruh teks. Halaman
kini menjadi **satu halaman panjang**; halaman Works tetap terpisah (diakses
lewat tombol "More Featured Work") dan hanya disesuaikan gayanya dulu —
perbaikan lanjutan menyusul. Aset milik pemilik (CV, link sosial, OG image)
tetap tertunda dan tidak dikarang.

## Goals

- Publik `/[lang]` menjadi satu halaman panjang sesuai `Tampilan keseluruhan.png`:
  Hero → About → Featured Work → Workflow → Trusted By → Contact → band
  "PERSONAL PORTFOLIO" → Footer.
- Font display **Big Shoulders Display** + font body **Poppins** (keduanya
  Google Fonts via `next/font/google`, pola sama dengan `Geist` yang sudah ada).
- Bahasa visual: monokrom (charcoal di atas putih), latar grid garis putus-putus
  (dibuat via CSS pattern, bukan gambar), tombol pil gelap dengan ikon panah
  dalam lingkaran, aksen merah untuk tanda wajib form.
- Seluruh teks baru tersedia id + en di dictionary (desain berbahasa Inggris →
  diterjemahkan untuk locale id).
- Form inquiry **fungsional** (keputusan pemilik: opsi 1) via server action +
  Resend diteruskan ke email admin.
- `bun run verify` + `npm run verify` hijau di setiap tahap; commit per tahap.

## Non-goals / Anti-goals

- Admin **tidak diubah** sama sekali (UI, token, tema, i18n admin).
- Tidak ada route/halaman baru selain yang sudah ada; tidak ada halaman
  Workflow/Experience terpisah (footer menunjuk anchor section di Home).
- Tidak ada nilai kontak/sosial yang dikarang: link Instagram/LinkedIn/Threads/
  GitHub, nilai email/WA, file CV, OG image tetap tertunda milik pemilik
  (tersembunyi, tanpa link rusak).
- Tidak ada dependensi baru; tidak ada perubahan `.env*`, PRD, atau skema DB.
- Tidak ada klaim verifikasi visual browser (environment tanpa browser tooling);
  bukti = test SSR + build.

## Constraints

- PRD `docs/PRD.md` tidak diedit; semua deviasi dicatat di
  `docs/prd-review-matrix.md` (pola Task 096/099–101).
- Deviasi PRD yang tercatat: (a) §Contact "tidak menggunakan form kontak" →
  kini ada form inquiry fungsional (keputusan eksplisit pemilik, opsi 1);
  (b) route `/about` & `/contact` dihapus karena kontennya jadi section Home;
  (c) section baru (Workflow, Trusted By, Languages) mengikuti desain pemilik.
- Semua komponen publik tetap server-first; aksi form = server action dengan
  validasi server; tanpa secret di client.
- Responsif 1440/768/390 (dibuktikan via test SSR/klasifikasi class, bukan
  screenshot), keyboard + aria + i18n id+en dipertahankan.
- Gambar dari `docs/design/` (total 29MB PNG) di-optimasi dulu menjadi aset
  `public/` berukuran wajar (sharp dijalankan sebagai tool luar, **tidak**
  ditambahkan ke `package.json`), lalu dirender dengan `next/image`.

## Approaches (pertimbangan cara bangun)

1. **Incremental foundation-first (DIPILIH)** — fondasi dulu (font, token
   warna/tipografi publik, pattern grid, gaya tombol) → shell (Navbar/Footer
   baru) → section Home berurutan dari atas → restyle halaman Works → form
   contact → pembersihan test/docs. Setiap tahap: format + verify hijau +
   commit. Dampak diff terkontrol, 211 test yang ada bisa diperbarui bertahap.
2. **Big-bang rewrite** — semua halaman diganti sekaligus. Ditolak: diff raksasa,
   sulit direview, satu kegagalan test menutupi semuanya.
3. **Spike visual per section di browser** — tidak ada browser tooling di
   environment; bukti visual tidak bisa dikumpulkan. Ditolak (verifikasi tetap
   SSR + build, seperti Task 094).

## Keputusan yang sudah diambil (bersama pemilik)

- **Struktur**: satu halaman panjang; hanya `/[lang]/works` yang tetap jadi
  halaman terpisah (via tombol "More Featured Work"). Route `/[lang]/about` dan
  `/[lang]/contact` dihapus (konten pindah ke section Home).
- **Navigasi**: Navbar & footer memakai anchor — Home → `#home`, About →
  `#about`, Works → `#works` (section featured), Contact → `#contact`,
  "Get In Touch" → `#contact`. Footer "Workflow" → `#workflow`,
  "Experience" → `#experience` (section Trusted By). Halaman Works hanya
  dicapai lewat tombol "More Featured Work".
- **Form contact**: opsi 1 — fungsional via Resend ke email admin (server
  action + validasi + i18n). Nilai kontak kanal lain & link sosial menyusul
  setelah desain terimplementasi (tetap tersembunyi sampai ada).
- **Halaman Works**: rute dan revisi tile 3 kategori (Graphic Design / Web
  Development / UI Design) dipertahankan; hanya restyle gaya baru; perbaikan
  lanjutan menyusul.
- **Admin**: tidak tersentuh sama sekali.
- **Font**: `Big_Shoulders_Display` (judul, uppercase) + `Poppins` (body) via
  `next/font/google`. Class/token lama (`text-h1`, `ink`, dst.) **tidak
  diubah definisinya** karena dipakai admin — publik memakai class/token baru
  yang di-*scope* publik agar admin tidak ikut berubah.
- **Nama di Hero**: mengikuti desain pemilik — "AHMAD HANIF" (nama lengkap
  "Ahmad Hanif Abqari" dipakai di mini-form footer sesuai desain).
- **Dark mode publik**: publik tetap light-only seperti sekarang (desain
  hanya punya varian terang); admin tetap punya tema sendiri.

## Peta section → implementasi

| # | Section (desain) | Isi / sumber teks | Implementasi |
|---|---|---|---|
| 1 | Hero | "AHMAD HANIF", "Creative Designer & Developer", 6 logo tools, foto ghost | `background home.png` (di-optimasi) via `next/image`; logo tools dari aset; id+en |
| 2 | About | "ABOUT ME", "CREATIVE DESIGNER AND WEB DEVELOPER", strip foto, MY BIO, Languages (Arabic 70 / English 50 / Indonesian 100) | `foto untuk section about.png`; teks bio dari desain; bar bahasa = list statis dari desain |
| 3 | Featured Work | "FEATURED WORK", heading, grid project, tombol More Featured Work | data dari `listPublishedProjects` (Published + Featured maks 3 + ordering, aturan PRD dipertahankan); tombol → `/[lang]/works` |
| 4 | Workflow | "TOOLS I USE" (Figma, Inkscape, Canva, HTML & CSS, JavaScript, Git), 4 kartu proses + ikon panah, tombol Contact Me | `ikon panah pada section procces.png`; teks kartu dari desain; tombol → `#contact` |
| 5 | Trusted By | "TRUSTED BY", "VARIOUS INSTITUTIONS AND EVENT", 4 kartu (Laista, Islamic Boarding School, Mufqu, Lucta) | teks 100% dari desain pemilik (konten owner) |
| 6 | Contact | "LET'S WORK TOGETHER", heading, form (Full Name, Email, Project Type, Project Budget, message) + Send Inquiry | server action + Resend → email admin; opsi dropdown diusulkan di bawah |
| 7 | Band + Footer | "PERSONAL PORTFOLIO"; PAGES (Home/About/Workflow/Experience/Contact), kolom sosial, foto, mini-form "LET'S TALK", tombol Let's Work Together | `foto pada section terakhir.png`; link sosial tersembunyi sampai pemilik memberi URL; mini-form → anchor `#contact` |

## Prinsip teks: desain pemilik mutlak

Seluruh teks mengikuti desain **apa adanya**, tanpa usulan perubahan dari
builder: pengulangan label/judul antar section dan pilihan copy semuanya
diterapkan persis seperti di `docs/design/`. Pengecualian satu-satunya
(revisi pemilik): ejaan **"PROCCES" → "PROCESS"** (judul section Featured
Work). Terjemahan locale `id` dibuat setia terhadap teks desain tersebut.

## Konten yang menyusul dari pemilik

- **Opsi dropdown Project Type & Project Budget**: daftar opsi final adalah
  milik pemilik dan akan menyusul (bersama nilai kontak/media sosial) setelah
  desain terimplementasi. Sampai nilainya ada, form dibangun dengan field +
  validasinya siap, dan opsi diisi dari dictionary id+en begitu pemilik
  memberi daftarnya (tidak ada opsi yang dikarang builder).

## Rencana tahapan (untuk plan selanjutnya)

1. Fondasi: font (Big Shoulders + Poppins), token/warna publik baru, pattern
   grid, gaya tombol pil+panah, aset gambar di-optimasi ke `public/`.
2. Shell: Navbar (anchor + Get In Touch + ID/EN) & Footer baru sesuai desain.
3. Section Home berurutan: Hero → About → Featured → Workflow → Trusted By →
   Contact → band → integrasi; hapus route `about` & `contact`; perbarui
   link/metadata/sitemap internal.
4. Restyle halaman Works (tile 3 kategori dipertahankan).
5. Form inquiry fungsional (server action + Resend + validasi + i18n).
6. Teks id+en lengkap, update test yang terdampak, update
   `prd-review-matrix.md`, verify penuh, commit per tahap.

## What's left to the builder

- Detail class Tailwind per komponen, strategi optimasi gambar (dimensi/quality),
  pola grid CSS, struktur server action form (validasi, pesan error i18n,
  alur Resend ke email admin), pemutakhiran test yang terdampak, dan urutan
  commit per tahap.
