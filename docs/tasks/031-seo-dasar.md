# Task 031 — SEO Dasar (Metadata + Tampilan Link)

- **Fase:** 1. Scaffold
- **Bergantung pada:** 025, 027
- **Spesifikasi PRD:** §11 SEO; §14 SEO

## Tujuan

Metadata dasar per halaman (judul, deskripsi, link preview) id/en;
**tanpa fitur SEO lanjutan** (SEO ditunda; kebutuhan metadata dasar boleh
ditentukan saat implementasi, bukan menganggap SEO lanjutan disetujui).

## Kriteria penyelesaian

- [x] `generateMetadata`/metadata per halaman + Open Graph dasar.
- [x] Tidak menambah analytics/SEO lanjutan.

## Verifikasi

Metadata ter-render; tidak ada fitur di luar PRD.

## Keputusan & temuan (task 031)

- **`src/i18n/metadata.ts`** — helper `createPageMetadata({locale, title,
  description, path?})` → `Metadata`, reusable untuk Home/About/Works/
  Contact (049–051). Output per halaman + per locale id/en:
  - `title`, `description`
  - `alternates.canonical` = `/{locale}` (+suffix); `alternates.languages`
    `id`, `en`, `x-default` (x-default → `/en` + suffix); suffix
    dihitung tanpa prefix locale; canonical pakai prefix locale.
  - `openGraph`: `type=website`, `siteName="Hanif Abqari"` (nama PRD,
    id + en sama, bukan diarang), `title`, `description`, `url`,
    `locale` `id_ID`/`en_US`, `alternateLocale`, `images` **hanya bila
    `OG_IMAGE` non-`[...]`** (`{url, alt}`).
  - `twitter`: `card` `summary` / `summary_large_image` bila image,
    `title`, `description`, `images` bila image.
- **Root `[lang]/layout.tsx` `generateMetadata`.** Judul + deskripsi
  sudah per-locale dictionary `meta.title` / `meta.description` (task
  025); placeholder KONTEN PENDING nyata repo: en `[Portfolio Title]` /
  `[Short portfolio description]`, id `[Judul Portfolio]` / `[Deskripsi
  singkat portfolio]` (konvensi `[...]`, **tidak mengarang**; PRD §14;
  koreksi pemilik). Tambah **`metadataBase`** bila tersedia. `metadataBase`
  sumber berurutan `SITE_URL` → `NEXT_PUBLIC_SITE_URL` →
  `VERCEL_PROJECT_PRODUCTION_URL` → `VERCEL_URL`; `[...]`/kosong/invalid
  → di-omit; `https://` ditambahkan bila perlu; **tidak mengarang URL
  produksi; URL final menunggu pemilik + task 032 (Vercel).** 
  - **Penting empiris:** halaman `[lang]` `○` pre-rendered; `metadataBase`
    + canonical + share URL untuk route ini dihitung saat BUILD. Env
    `SITE_URL` harus tersedia **saat `npm run build`,** tidak cukup
    `next start`. Kondisi ini diuji. (Cache Components + Next metadata
    merging; page `generateMetadata` Home sets `openGraph` full untuk
    override root shared; `metadataBase` root `[lang]` applies segment +
    below.)
- **Home `[lang]/page.tsx`.** `generateMetadata` per halaman memakai
  `createPageMetadata`, `path=/${lang}`, dictionary `meta.*`. Halaman
  masih placeholder; **Hero konten task 044** akan memberi judul/
  deskripsi sesungguhnya (halaman memakai helper sama; tidak mengarang).
- **`app/global-not-found.tsx`.** `<title>{notFoundCopy.title}</title>`
  + `<meta name="description" content={notFoundCopy.message}>`, id + en
  dari `notFound.*` task 030; Next menyuntik `<meta name="robots"
  content="noindex">`; `<html lang>`. Tanpa share-image/OG lanjutan untuk
  404. (`global-not-found` standalone + `<head>`.)
- **Open Graph gambar sharing.** `OG_IMAGE = "[...]"`. Kondisi kosong/
  `[...]` → `og:image`, `og:image:alt`, `twitter:image`, dan kartu
  `summary_large_image` TIDAK di-render; **tidak membuat foto/image
  palsu; tidak menambah `public/og-image.png`.** Template screenshot
  `public/` hanya Next scaffold, tidak relevan. Pemilik set `[...]` →
  `/og-image.png` (letak `public/og-image.png`) atau URL final +
  `summary_large_image`. **Rendered + reverted test:** temporary
  `OG_IMAGE='/og-image.png'` + rebuild → `og:image`, `og:image:alt`,
  `twitter:image`, `twitter:card=summary_large_image` ter-render; restore
  + rebuild + full test + scan no test value. (Dimensi `og:image:width`
  / `og:image:height` tidak di-set; Next mengisi bila file lokal yang
  terdeteksi; tidak dianggap kriteria.)
- **Scope discipline — tidak menambah:** sitemap, robots.txt/rules,
  keywords, JSON-LD/schema, Search Console, analytics/events/pageviews,
  Google Analytics, Lighthouse/Core Web Vitals, `robots`, `noindex`
  custom kecuali Next built-in 404, SEO per project, feature di luar
  PRD. SEO lanjutan pending PRD §11/§14.
- **Verifikasi** (TDD rendered test scratch di `C:\tmp`, sekali
  **RED** melihat fail sebelum implement, sekali **GREEN**; skills
  `ponytail`, `test-driven-development`, `verification-before-completion`;
  verification suites repo juga dicek jalur `npm run verify`-equivalent
  lint + format + typecheck + build; test scratch tidak di-commit):
  - **RED awal:** OG/canonical/hreflang/og + 404 + sharing fields absent;
    satu check test saya salah (scan `[...]` match Navbar CV `[...]`
    task 028) dikoreksi. Rendered title + description awal sudah id/en
    placeholder.
  - **GREEN production (`next start`, rendered HTML, `curl.exe`, id +
    en):**
    - `<title>`, `<meta name="description">`, `og:title`,
      `og:description`, `og:url`, `og:type`, `og:site_name`, `og:locale`,
      `og:locale:alternate`, `twitter:card`, `twitter:title`,
      `twitter:description`, `canonical`, `hreflang id`, `hreflang en`,
      `x-default`, `html lang`; `og:image` omitted sampai aset;
      `[...]` placeholder tidak di-inject ke attribute metadata; HTML
      apostrophe `&#x27;` rendering normal browser.
    - **id + en** `/id`, `/en`, `/id/xx`, `/en/xx` + status `/id`,
      `/en`, `/id/xx`, `/en/xx`, `/id/xx/yy`, `/en/xx/yy`, `/xx`,
      `/nonexistent`. `/id` title `[Judul Portfolio]`, `/en`
      `[Portfolio Title]`, desc id/en placeholder per repo. 
    - **404** title + desc + `noindex` + `lang`, h1 body id/en.
    - **Proxy regression task 025** spot-check id + `NEXT_LOCALE`, +
      earlier task030 suite; `/` + cookie id → `/id`, `/id` + `/en`
      `200`. `x-locale` proxy task 030 tidak terganggu.
  - **Conditional rendered tests:** `SITE_URL=https://example.com` at
    build + start → canonical `https://example.com/en`, `…/id`,
    `hreflang` absolute, `og:url`; temporary `OG_IMAGE`. Test-only
    values reverted; scan repo `example.com` only comment `mis.` Footer;
    `og-image.png` only comment metadata; `OG_IMAGE` `[...]`. **Clean
    build + full test after restore.** (Test-only `SITE_URL` not
    committed; no `.env*`.)
  - **`lint`, `typecheck`, `format:check`, `build`,** rendered checks
    hijau; `npm run format` di test scratch dikoreksi ke Prettier;
    build dijalankan shell Windows `cmd set` untuk env test + clean
    shell untuk final. (WSL→Windows `SITE_URL=x npm…` tidak propagate
    — shell grouping + interop; hanya testing, kode tak terpengaruh.)
- **Catatan jujur verifikasi visual:** saya (model) tidak bisa melihat
  gambar; verifikasi terstruktur + rendered + conditional + screenshot
  sosial bila ada + CDP disesuaikan; tidak ada klaim SEO-search
  performance. Placeholder konten + share image + URL produksi +
  tagline/konten halaman menunggu pemilik; `[...]` konvensi. Server
  verifikasi saya dihentikan; user server tidak dimaksud disentuh. 
- **Skipped/left honestly:** actual share-image artwork; production
  domain; per-page metadata pages About/Works/Contact karena halaman
  itu belum dibuat (helper siap); per-page title/description konten
  final task halaman; sitemap/robots/structured data pending SEO
  lanjutan; actual rendered image viewing karena model tidak menerima
  gambar. 
