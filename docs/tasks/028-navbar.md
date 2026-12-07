# Task 028 — Navbar Floating Capsule (Sticky + Mobile + CV + Language Switch)

- **Fase:** 1. Scaffold
- **Bergantung pada:** 025, 027, 008
- **Spesifikasi PRD:** §4.1; §13 navbar checks; §8

## Tujuan

Navbar **Floating Capsule**, **sticky** saat scroll, adaptasi mobile,
tautan Home/About/Works/Contact, **Download CV**, **language switch
id/en**; semua teks terjemahkan; responsive.

## Persyaratan & aturan dari PRD

- Menu navbar tidak ditambah; Download CV terpisah; hanya bahasa id/en.
- CV file final task 008.

## Kriteria penyelesaian

- [x] Navbar sesuai gaya + sticky + mobile nav.
- [x] Download CV berfungsi.
      *(mekanisme + styling + i18n + render terverifikasi; `href` =
      `[...]` placeholder + aset file & href final pending pemilik
      task 008/PRD §14; actual file download tidak bisa diverifikasi
      tanpa aset nyata; jangan membuat CV palsu.)*
- [x] Language switch berfungsi + persist.
- [x] i18n + a11y (label, fokus keyboard).

## Verifikasi

§13: navbar tautan + CV; sticky; mobile; switch bahasa.

## Keputusan & temuan (task 028)

- **Komponen `src/components/Navbar.tsx`** (`"use client"`, self-contained
  ala LanguageSwitch — cukup `locale`; pesan id/en di-bundle; **nol teks
  hardcoded**). Layout `[lang]`: header + LanguageSwitch sementara
  **diganti `<Navbar locale={locale} />`**. Tidak ada `overflow` baru
  pada ancestor; `<main>` tidak diubah. `sticky` relatif terhadap scroll
  body. Commit-ready.
- **Menu PERSIS PRD §4.1** (Home / About / Works / Contact / Download
  CV + pengalih bahasa id/en); **tidak ada menu/page/brand tambahan.**
  - Href prefix locale `/{locale}`, `/{locale}/about`, `/{locale}/works`,
    `/{locale}/contact`. **Target halaman About/Works/Contact = task
    049–051; sampai task itu tautan dirender tapi halaman masih 404** —
    dicatat jujur, bukan dianggap selesai.
  - `aria-current="page"` via `usePathname` (home exact match; route
    lain match + anak rute; trailing-slash dibersihkan); diperiksa
    rendered HTML + CDP + di panel mobile.
- **Gaya Floating Capsule:** `<header className="sticky top-4 z-40">`
  + `page-container`; inner `<nav aria-label={nav.menu}>`
  `rounded-2xl … border-zinc-200 bg-white/80 shadow-lg backdrop-blur
  p-2 md:rounded-full`. Warna §9.1 `ink`/`muted` + netral zinc; tanpa
  warna baru; teks sekunder hanya `muted`. Fokus keyboard
  `focus-visible` ring semua kontrol. Label/atribut i18n.
- **Download CV:** `<a href={CV_HREF} download
  className={buttonClasses("primary","sm")}>` + `nav.downloadCv`;
  `CV_HREF = "[...]"`. Task 008 (CV final) konten `[...]`: `file`,
  `format`, `download_name`, lokasi `[...]`, `mis.`=contoh; **tidak ada
  aset CV palsu**; PRD §14 "File CV final" pending. Tampil desktop +
  mobile; hanya diunduh. **Aktifkan pemilik:** taruh file di
  `public/assets/cv/…` (atau URL final) → set `CV_HREF` + opsional
  `download="nama.pdf"`; nilai final dari task 008.
- **i18n:** key baru **`nav.menu`** di `en.json` + `id.json`; key
  `nav.home/about/works/contact/downloadCv` dari task 025. Catatan
  konflik terbuka: task 006 (template kopy id = Home/About/Works/
  Contact + Download CV identik kedua bahasa) vs task 025 (committed:
  id = **Beranda/Tentang/Karya/Kontak/Unduh CV**). Perintah `lanjut`
  tanpa pemutusan eksplisit → **keputusan tercatat task 025
  dipertahankan**; tidak ada konten lama dihapus; pemilik bisa
  menyunting `id.json nav.*`. Catatan saya di tabel task 006 tidak
  diubah.
- **Mobile (<md; desktop `hidden md:flex`, mobile `md:hidden`):**
  hamburger (SVG hamburger↔X; `aria-label`, `aria-expanded`,
  `aria-controls`→`useId`); panel dropdown `md:hidden` berisi tautan +
  Download CV + LanguageSwitch; di-render saat `open`. **`Escape`**
  (listener keydown saat `open`, `preventDefault`) menutup + **fokus
  kembali ke hamburger**; klik hamburger toggle; klik tautan/CV panel
  menutup; **tutup otomatis saat rute berubah**. Kondisi diturunkan
  (`openPathname === pathname`) — tidak ada `setState`-in-effect
  (memenuhi `react-hooks/set-state-in-effect`; dua pendekatan lint
  dikoreksi; final lint hijau).
- **Verifikasi nyata** (Edge headless + CDP Chrome DevTools + `curl.exe`
  Windows; server `next dev` aktif di port 3000 — **server pengguna
  tidak disentuh**; instance verifikasi dibuat + dihentikan):
  - Rendered HTML `/en` + `/id`: `<header class="sticky top-4 z-40">`;
    nav `aria-label="Menu"`; links `/en[/about|/works|/contact]`;
    Download CV `download=""` + `buttonClasses("primary","sm")`;
    hamburger `aria-*`; LanguageSwitch; **aria-current**; label
    id/en; `/id`: Beranda/Tentang/Karya/Kontak/Unduh CV.
  - **Sticky numerik (scroll nyata, CDP):** spacer + `scrollTo(0,1000)`;
    `rect.top`=16px saat scroll 1000 == `top-4`; `position=sticky`,
    `top=16px`, `z-index=40`; `scrollHeight > innerHeight`. CSS
    Tailwind `.sticky .top-4 .z-40 .backdrop-blur .bg-white\/80
    .rounded-2xl .md\:rounded-full .md:flex .md:hidden …`
    ter-generate. (Tanpa melihat piksel; catatan di bawah.)
  - **Mobile panel (CDP width 390):** hamburger `md:hidden`; panel
    `md:hidden`; `aria-expanded` toggle; `aria-controls` id; panel
    berisi Home/About/Works/Contact + CV + LanguageSwitch id+en;
    `aria-label` i18n; **Escape tutup + focus return**; panel reset
    saat navigasi; `md:flex`/`md:hidden` responsif.
  - **Language switch + persist:** klik `id` → `NEXT_LOCALE=id` +
    navigasi `/id` + label id + panel reset. Proxy checks:
    `GET /` + `Cookie NEXT_LOCALE=id` + `Accept-Language en` → **307
    /id**; `NEXT_LOCALE=en` + `Accept-Language id` → `/en`;
    `NEXT_LOCALE=id` + `Accept-Language id`…; tanpa cookie +
    `Accept-Language id-ID` → `/id`. **Pilihan manual persist +
    prioritas** (PRD §8; cookie `NEXT_LOCALE`, `max-age` 1 thn,
    `path=/`, `samesite=lax`, secure di https; set hanya di event
    handler oleh LanguageSwitch task 025).
- **Screenshot tersimpan** `.next/verify/nav-desktop.png` (1440),
  `nav-tablet.png` (768), `nav-mobile.png` (390); hamburger terbuka
  diuji numerik lewat CDP, bukan piksel; `.next` gitignored.
- **Catatan jujur verifikasi visual:** saya (model) **tidak bisa
  melihat gambar** (harness: no image input); verifikasi dilakukan
  terstruktur + numerik; **screenshot tersimpan untuk pemilik memeriksa
  sendiri**, bukan klaim pemeriksaan piksel. (Kegagalan sementara di
  test harness saya dikoreksi; komponen lolos test.)
- **Final gate:** `lint`, `typecheck`, `format:check`, `build` hijau.
  Catatan: build dijalankan sementara server `next dev` pengguna di
  port 3000 aktif; `npm run build` memverifikasi production; port
  hanya pernah dipakai instance verifikasi + `next start` saya yang
  lalu menemukan `EADDRINUSE` karena server pengguna lebih dulu.
