# Task 030 — Halaman 404

- **Fase:** 1. Scaffold
- **Bergantung pada:** 009, 025, 027
- **Spesifikasi PRD:** §14; task 009

## Tujuan

Halaman **404** untuk rute tidak ditemukan sesuai keputusan task 009;
i18n id/en; gaya §9.1; tautan kembali; tidak menambah fitur.

## Kriteria penyelesaian

- [x] `not-found.tsx` (App Router; implementasi Next 16 yang
      framework-correct: **`app/global-not-found.tsx`** +
      `experimental.globalNotFound`, karena root layout di `[lang]`; lihat
      keputusan) + konten final task 009.
- [x] i18n; a11y; responsive.

## Verifikasi

Rute tak dikenal → 404; konten sesuai task 009.

## Keputusan & temuan (task 030)

- **Konten FINAL task 009, id + en draft:** *(konten task 009
  menyebut teks `[...]` boleh diganti pemilik; sementara ini pakai
  konten DRAFT task 009; pemilik bisa mengoreksi.)*
  - id: Judul **Halaman tidak ditemukan**; Pesan *Halaman yang Anda
    cari tidak ada atau sudah dipindahkan.*; CTA **Kembali ke Beranda**
    (→ Home `/id`); CTA **Lihat Karya** (→ Works `/id/works`).
  - en: Title **Page not found**; Message *The page you're looking for
    doesn't exist or has been moved.*; CTA **Back to Home** (→ Home
    `/en`); CTA **View Works** (→ Works `/en/works`).
  - Link **Works** target halaman masih pending **task 051** (sampai
    itu link dirender tapi halaman 404 — bukan target 404 sendiri;
    **Home `/[locale]` siap**); dicatat, bukan dianggap selesai.
  - **Tidak menambah fitur; tidak ada fakta diarang; halaman hanya
    untuk rute tidak ditemukan.**
- **i18n keys** `notFound.title`, `notFound.message`, `notFound.backHome`,
  `notFound.viewWorks`, id + en. `Record<Locale, Dictionary>` typecheck
  key parity. `<html lang={locale}>`. Semua teks terjemahan; tidak ada
  teks hardcoded di komponen. `en` = draft terjemahan per konvensi; id
  PRD wording task 009 persis.
- **Styling §9.1 Clean & Elegant:** `text-h1`, `text-lead`, `ink`/
  `muted`, `page-container`, `surface`, `flex-1`, responsif
  `flex-col → sm:flex-row`; full document min-h-full; focus-visible;
  `buttonClasses("primary"/"secondary","md")`. a11y `<main
  aria-labelledby>`, `<h1 id="not-found-title">`, dua `<a>`. Keputusan
  task 009 standar 404.

### Framework investigation (Next 16 docs + empirikal; repo AGENTS
aturan baca `node_modules/next/dist/docs`)

Attempts yang **dikoreksi** (jujur, bukan dipatch siluman):

1. Root `app/not-found.tsx` + `<html>/<body>` sendiri → **conflict**
   dengan Next-injected `DefaultLayout` (hydration mismatch `<html>`
   `<body>` + attrs); **Cache Components** `runtime data during
   prerendering` pada `headers()`/`cookies()`. → dihapus.
2. `[lang]/not-found.tsx` di dalam `[lang]` layout + `x-locale` proxy +
   `export const instant=false` → build hijau + `notFound()` siap,
   **tapi UNMATCHED URLS tetap rendered builtin `_not-found`, BUKAN
   `[lang]`.** Next `not-found.js` per-segment renders `notFound()`
   throws; unmatched global → root `app/not-found`; `[lang]` matcher
   tidak match `/en/xx`. → dihapus.
3. **FINAL — `app/global-not-found.tsx`.** Next 16 `global-not-found`
   (experimental `globalNotFound: true`) + flag `next.config`. Next docs:
   - "Used to define a global 404 page for unmatched routes across your
     entire application… bypasses layout; render full HTML document
     `<html><body>`; import globals + fonts."
   - Known use case: **root layout uses top-level dynamic segments
     (`app/[lang]`, `app/[country]`)** making `app/not-found` +
     `app/[lang]/not-found` harder.
   - handles unmatched URLs + `notFound()`.
   - **`export const instant = false`** (Next-recommended *block* vs
     `<Suspense>`, because `headers()` runtime data + per-request page
     can't prerender; Cache Components flagged otherwise).
- **Proxy `src/proxy.ts`** (task 025): tambah `x-locale`. Ketika
  `matchedLocale` (`/en` `/en/…` `/id` `/id/…`), `return
  NextResponse.next({ request: { headers: [...x-locale=locale] } })`
  **instead of bare `return;`.** `x-locale` memilih `id`/`en` render
  404. Ketika tidak `matchedLocale`, proxy redirect 307 ber-prefix
  locale (detectLocale cookie→Accept-Language→en; unchanged) yang lalu
  matching request set `x-locale`. Response-rendering perilaku
  existing lain tidak berubah.
- **Locale `currentLocale()`**: `x-locale` valid → locale; fallback
  `en`. Because proxy menyuntik `x-locale`, `/id/xx` renders id;
  `/en/xx`, `/xx -L id` (proxy picks `/id/xx`) renders id; `/xx -L
  en` `/en`. Root `/xx` **307** dulu, 404 hop kedua.
- **Production tests** (`next start`, `curl.exe`, production build
  hijau; lint + typecheck + format + build):
  - **Rendered id + en konten lengkap** untuk `/id/xx`, `/en/xx`:
    title/message/CTA1/CTA2 labels + hrefs `/id` `/id/works`, `/en`
    `/en/works`; `html lang`; `aria-labelledby`; `id`; `page-container`;
    *not builtin*.
  - **Route checks:** `/xx` `/nonexistent` **307→** `/en/xx` `/id/xx`
    (locale); `/xx -L id-ID` → **404** `/id/xx`; `/en/xx` `/id/xx`
    `/en/xx/yy` `/id/xx/yy` **404**; `/xx` first-hop `307`, not `404`
    (jujur, sesuai proxy); `/en` `/id` `/en/xx` `/id/xx` `/en/xx/yy`
    `/id/xx/yy`; `/en`,`/id` **200**; `/` **307**.
  - **`notFound()`** siap dipanggil di `[lang]` + render `global-not-
    found`. **notFound key checks**.
  - **Regression proxy suite task 025** di re-run **kedua** approach +
    task 030:
    - `/` no header → `/en`; `/` + `id-ID,id;q=0.9` → `/id`; `/` +
      `en-US` → `/en`; `/` + `fr-FR,fr;q=0.9,id;q=0.8` → `/en`;
      `/` + `NEXT_LOCALE=id` + `Accept-Language: en-US` → `/id`;
      `/` + `NEXT_LOCALE=en` + `Accept-Language: id-ID` → `/en`;
      `/` + `NEXT_LOCALE=xx`…; `/about` + `id-ID` → `/id/about`;
      `/en` + `NEXT_LOCALE=id` no loop + `200`. **Semua hijau.**
  - **Responsive numeric + console + screenshot** (Edge headless + CDP,
    1440/768/390; tidak menambah tooling project): no horizontal
    overflow; `h1` rendered + fits + text; `h1` id; 2 CTAs rendered +
    fit; page fills viewport; `html lang`. **No hydration/mismatch
    errors.** Console noise tersisa = page itself `404` resource +
    favicon + **benign font-preload** warnings, bukan error rendering.
    Screenshot `.next/verify/notfound-1440/768/390.png` (gitignored).
- **Catatan jujur verifikasi visual:** saya (model) **tidak bisa
  melihat gambar**; verifikasi terstruktur + numerik + rendered HTML +
  CDP + screenshot disimpan untuk pemilik. **Proses `next dev` server
  user di port 3000** sempat turun saat `npm run build`; saya start
  server verifikasi sendiri + hentikan instance verifikasi (server
  user tidak disentuh secara sengaja; user bisa `bun run dev`); tidak
  ada perubahan `.env`. 
- **Server test harness + scripts** hanya di `.next/verify`
  (gitignored); instance verifikasi dihentikan.
- **Final gate:** `lint`, `typecheck`, `format:check`, `build` hijau
  (format re-check terpisah; docs di `.prettierignore`).
