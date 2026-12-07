# Task 029 — Footer Creative

- **Fase:** 1. Scaffold
- **Bergantung pada:** 025, 027, 006, 007
- **Spesifikasi PRD:** §5.5; §13 footer check; §9.1

## Tujuan

Footer gaya **Creative**: tipografi besar **"HANIF ABQARI"**, tagline
singkat (task 006), tautan Home/About/Works/Contact, ikon sosial (task 007),
copyright, aksen warna + elemen grafis; i18n id/en; responsive.

## Persyaratan & aturan dari PRD

- Tidak menambah tautan/menu; sosial hanya yang ditetapkan task 007.

## Kriteria penyelesaian

- [x] Semua elemen §5.5 hadir; tagline rendered.
      *(tagline = `[...]` placeholder; **tagline final pending pemilik**
      PRD §14 + task 006, ditandai jujur, tidak mengarang.)*
- [x] i18n; a11y; responsive.

## Verifikasi

§13 footer check.

## Keputusan & temuan (task 029)

- **Komponen `src/components/Footer.tsx`** (`locale`, self-contained;
  pesan id/en; **nol teks hardcoded kecuali nama "HANIF ABQARI"** yang
  ditetapkan PRD, bukan terjemahan). Layout `[lang]`:
  `<Footer locale={locale} />` setelah `<main>`; `<footer>`
  contentinfo; `<main flex-1>` mendorong footer ke bawah. Tidak
  mengubah halaman; tidak menambah menu/tautan; tidak ada konten lama
  dihapus.
- **Elemen §5.5 (semua hadir):**
  - **Tipografi besar** `HANIF ABQARI` — `text-display font-semibold
    tracking-tight text-ink`, kontainer `page-container`. Verifikasi:
    *"no horizontal overflow" + bounding-box nama muat dalam viewport*
    di 1440/768/390.
  - **Tagline singkat** `footer.tagline` id + en = `[...]`. Tagline
    final pending PRD §14 + task 006 (`[...]`; *mis.* "Creative Designer
    & Developer." hanya contoh bentuk task 006, bukan keputusan).
    **Rendered placeholder, tidak mengarang.**
  - **Links** Home/About/Works/Contact → `/{locale}`,
    `/{locale}/about`, `/{locale}/works`, `/{locale}/contact`; i18n
    `nav.*` (task 025 committed: id Beranda/Tentang/Karya/Kontak);
    `focus-visible`; **target halaman masih 404 sampai task 049–051**
    (dicatat, bukan dianggap selesai). **Conflict task 006 vs 025
    (label id)** dicatat task 028; reuse `nav.*`. Footer `nav
    aria-label={footer.navLabel}` ("Site navigation" / "Navigasi situs")
    **berbeda** dari navbar `aria-label="Menu"` (a11y duplicate-landmark
    label); navbar `menu` key dipakai navbar, tidak di footer.
  - **Ikon sosial** — kanal PERSIS task 007 + PRD §14: **Email,
    WhatsApp, Instagram, GitHub, LinkedIn**; tidak ada kanal baru.
    **Render hanya kanal terisi**: nilai `[...]`, kosong, `null`, atau
    blank → **disembunyikan; tidak ada tautan rusak** (aturan task
    007). **Semua nilai final pending pemilik** (`SOCIAL_VALUES`, kontak
    final task 007); `[...]`. Template `[...]`, **tidak ada nilai
    palsu**. Mechanics:
    - `email` `mailto:`; `whatsapp` nomor→`https://wa.me/<digits>`
      (`+62 812-3456-7890` → `6281234567890`); nilai `http(s)` apa
      adanya; `instagram`/`github`/`linkedin` URL.
    - `target="_blank"`, `rel="noopener noreferrer"`, `aria-label`
      per kanal i18n (`footer.email/whatsapp/instagram/github/
      linkedin`, id+en; kanal `footer.socialLabel` untuk `<nav
      aria-label>`); `<nav>` sosial rendered only when `socials.length
      > 0`; SVG `aria-hidden`; SVG icons inline minimal (no external
      assets; no icon library; tidak menambah tooling PRD).
    - **Verifikasi (tidak meninggalkan konten palsu):** sementara inject
      contoh (email/WhatsApp/Instagram/GitHub/LinkedIn dengan domain
      `example.com`/`user`, nomor contoh task 007, `mis.`) → semua
      kanal rendered + href konstruksi + `aria-label` + target/rel
      terverifikasi di rendered HTML; **restore `[...]` + verify hidden
      + byte-identical backup + scan no test value di repo**; rendering
      kosong = tersembunyi. Tidak ada verifikasi tautan hidup (no real
      URL; task 007 aturan tidak ada tautan rusak; verifikasi tautan
      tujuan menunggu nilai final pemilik).
  - **Copyright** `footer.copyright` id + en = `© [...] Hanif Abqari.
    [...]` (template task 006; `[...]` placeholder; dua `[...]` pada
    template sumber, satu slot year + satu konten; **tidak mengarang
    tahun/teks; pemilik isi `© <year> Hanif Abqari. <...>`** sesuai
    template). `<p>` terpisah `border-t`.
  - **Aksen warna + elemen grafis** — short accent bar `bg-red-600`
    (**warna `red-600` sanctioned task 026**; tidak ada warna produk
    baru di luar keputusan; §9.1 aksen multicolor terarah; kontras
    red-600 di atas putih ≥AA dicatat task 026); **inline aria-hidden
    SVG grafis** (geometrik + asterisk-like), tanpa aset eksternal;
    `border-t border-zinc-200`.
- **i18n keys tambahan** `footer.*` di `en.json` + `id.json`:
  `tagline`, `copyright`, `socialLabel`, `navLabel`, `email`, `whatsapp`,
  `instagram`, `github`, `linkedin`. `Record<Locale, Dictionary>`
  typecheck memaksa key parity id/en. Key reuse `nav.*`. No hardcoded
  text. `en` = draft terjemahan; `[...]` placeholder §14.
- **Responsive (§9.2):** `flex flex-col` → `md:flex-row md:justify-
  between md:items-start`; grid konten; `page-container` padding
  responsif; display `clamp`. **CDP verifikasi numerik 1440/768/390:**
  `scrollWidth - innerWidth` (overflow) `<= 1`; nama `rect.left >= 0` +
  `rect.right <= innerWidth`; `nameRendered`; `linksCount` ≥ 4;
  copyright + tagline + name ter-render; di restored state social
  hidden. Screenshot scroll-ke-footer `.next/verify/footer-1440.png`,
  `footer-768.png`, `footer-390.png` (gitignored).
- **a11y (§9.3 + §13):** `<footer>`; `<nav aria-label>`; i18n aria;
  `aria-hidden` dekoratif; `focus-visible` ring; kontras §9.1 ink/muted
  (task 027 catatan `#777777` di ambang AA §9.1 diwajibkan, teks utama
  `#191919` AAA; `muted` hanya untuk sekunder); tidak ada kontrol
  interaktif non-keyboard. 
- **Catatan jujur verifikasi visual:** saya (model) **tidak bisa
  melihat gambar**; verifikasi terstruktur + numerik + rendered HTML +
  CDP + screenshot disimpan untuk pemilik. HANIF ABQARI overflow
  numerik tidak terdeteksi di breakpoint diuji. Tidak ada klaim
  pemeriksaan piksel. CDP test harness saya di `.next/verify/`
  (gitignored); instance verifikasi dihentikan; **server `next dev`
  pengguna di port 3000 tidak disentuh** (kill filter khusus instance
  CDP, bukan kill-all server).
- **Final gate:** `lint`, `typecheck`, `format:check`, `build` hijau
  (dijalankan saat server `next dev` pengguna di port 3000 aktif).
