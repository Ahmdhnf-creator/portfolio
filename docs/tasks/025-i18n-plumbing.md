# Task 025 — i18n Plumbing Bahasa Indonesia + English

- **Fase:** 1. Scaffold
- **Bergantung pada:** 019, 006
- **Spesifikasi PRD:** §8; §4.1 language switch; §6.1

## Tujuan

Implementasi i18n **id + en**: routing locale, message files, **deteksi
bahasa browser** pengunjung pertama (id→id, en→en, lain→default English),
**persist pilihan manual**, preferensi tersimpan kunjungan berikutnya;
admin juga id/en + preferensi tersimpan (§6.1, §8); komponen pengalih bahasa.

## Persyaratan & aturan dari PRD

- Public wajib semua teks terjemahkan (§8); admin id/en.
- Browser non id/en → English.
- Tidak menambah bahasa lain.
- Semantik PRD (kata dialog dsb.) konsisten kedua bahasa.

## Kriteria penyelesaian

- [x] Routing locale + message id/en; missing key fallback.
- [x] Deteksi browser + persist + default EN + language switch.
- [x] Komponen language switch dapat dipakai public + admin.

## Verifikasi

Simulasi browser id/en/lain; pilihan manual persist; semua key ada 2 versi.

## Keputusan & temuan (task 025)

- **Pola Next 16 (dokumen resmi dibaca dulu):** `middleware` sudah
  **deprecated** → memakai **`src/proxy.ts`** (`export function proxy` +
  `config.matcher`). Root layout pindah ke **`src/app/[lang]/layout.tsx`**
  (pola resmi i18n Next 16 — root layout boleh di dalam dynamic segment;
  `<html lang>` per-locale). `generateStaticParams` **wajib** karena Cache
  Components aktif → `/en` & `/id` di-prerender (build: `○ /id`, `○ /en`).
- **Deteksi bahasa (PRD §8), urutan prioritas di proxy:**
  1. Cookie **`NEXT_LOCALE`** (pilihan manual) → menang atas header
     (PRD: "pilihan manual … menjadi prioritas pada kunjungan berikutnya").
  2. `Accept-Language` → **tag dengan q tertinggi** (bahasa utama browser);
     subtag utama: `id-ID`→id, `en-US`→en.
  3. Selain keduanya / tanpa header → **default English**.
  - Redirect **307** (sementara, default `NextResponse.redirect`) — hasil
    deteksi bervariasi per pengunjung sehingga tidak boleh di-cache
    permanen (308/redirect permanen akan salah untuk kasus ini).
  - **Ruling:** hanya **bahasa utama** (tag q tertinggi) yang dipakai —
    browser `fr-FR,fr;q=0.9,id;q=0.8` → **en** (bukan id), karena PRD
    menyebut "browser berbahasa X" = bahasa utama browser, bukan preferensi
    kedua yang tersirat di header.
  - Path yang **sudah berprefix** `/id` atau `/en` dilewatkan tanpa
    redirect (prefix menang atas cookie — terverifikasi `/en` + cookie
    `NEXT_LOCALE=id` tetap 200 `/en`, tanpa loop).
- **File dibuat:**
  - `src/i18n/config.ts` — `locales` (id, en saja), `Locale`,
    `defaultLocale = "en"`, `LOCALE_COOKIE = "NEXT_LOCALE"`, `hasLocale`.
    Tanpa `server-only` (dipakai server + client + proxy).
  - `src/i18n/messages/en.json` + `id.json` — key: `nav.*` (label navbar
    §4.1: Home/About/Works/Contact/Download CV → Beranda/Tentang/
    Karya/Kontak/Unduh CV), `language.*` (label switch), `meta.*`
    (judul + deskripsi, §8 mewajibkan keduanya diterjemahkan) dengan
    **placeholder `[...]`** sesuai konvensi konten pending §14 — tidak ada
    fakta dikarang.
  - `src/i18n/dictionary.ts` — `server-only`; `en` = sumber kebenaran;
    `Record<Locale, Dictionary>` **memaksa typecheck**: key hilang di
    `id.json` → error TS (terverifikasi uji negatif: hapus `nav.home` →
    `tsc` gagal di 2 file, restore → hijau). Runtime: `getDictionary`
    merge locale di atas `en` → **missing key fallback** ke English
    (jaring pengaman bila ada edit di luar typecheck).
  - `src/components/LanguageSwitch.tsx` — `"use client"`; **self-contained**
    (cukup prop `locale` + opsional `className`, label diambil dari file
    pesan sendiri) → siap dipasang **public (navbar §4.1) maupun admin
    (sidebar §6.1)** tanpa wiring terjemahan tambahan. Klik: set cookie
    `NEXT_LOCALE` (path=/, max-age 1 thn, samesite=lax, secure bila https)
    lalu navigasi ke path sama dengan prefix locale lain
    (`/en/about` → `/id/about`).
  - `src/app/[lang]/layout.tsx` + `page.tsx` (pindah dari `src/app/`) —
    layout: `generateStaticParams` id/en, `generateMetadata` dari
    dictionary (judul/deskripsi terjemahan), header berisi switch; page:
    `hasLocale` → `notFound()` (pola guide — **bukan** di root layout,
    agar tidak melempar dari boundary teratas).
- **Verifikasi nyata** (dev server + `curl.exe` Windows):
  - `/` tanpa `Accept-Language` → **307 `/en`** (default EN) ✓
  - `/` + `id-ID,id;q=0.9` → **`/id`**; + `en-US` → **`/en`**; +
    `fr-FR` → **`/en`** (bahasa lain → default EN) ✓
  - `/` + cookie `NEXT_LOCALE=id` + `Accept-Language: en-US` →
    **`/id`** (cookie manual menang) ✓
  - `/about` + `id-ID` → **`/id/about`** ✓
  - `/en` → 200 `<html lang="en">` `<title>[Portfolio Title]</title>`;
    `/id` → 200 `<html lang="id">` `<title>[Judul Portfolio]</title>` —
    **bukti dictionary termuat & terjemahan render** ✓
  - Meta description terjemahan: `[Short portfolio description]` vs
    `[Deskripsi singkat portfolio]` ✓
  - `/en` + cookie `NEXT_LOCALE=id` → **200, tanpa loop** ✓
  - `/xx` → 307 `/en/xx` → **404** (locale tak dikenal) ✓
  - Switch ter-render di halaman: `/id` → aria-label `Bahasa` /
    `Bahasa Indonesia` / `English`; `/en` → `Language` / `Indonesian` /
    `English`; href `/id` & `/en` ✓
  - `lint`, `typecheck`, `format:check`, `build` **hijau**.
- **Catatan jujur:**
  - **Penulisan cookie** (`document.cookie` di `onClick`) tidak bisa
    diklik via curl — diverifikasi lewat (a) kode satu baris yang jelas +
    aturan React Compiler (`react-hooks/immutability`) yang justru
    menuntut mutasi cookie berada **di dalam handler** (dipindah inline),
    dan (b) uji **baca** cookie oleh proxy (butir 5 di atas) yang
    membuktikan jalur prioritasnya. Uji klik penuh butuh browser
    headless — tidak tersedia di task ini.
  - **Fallback missing key** tidak bisa dipicu saat runtime karena
    typecheck sudah mencegah key hilang (uji negatif terbukti) — fungsi
    merge tetap diuji-desain sebagai jaring pengaman; kepatuhan
    kelengkapan diverifikasi typecheck sesuai kriteria verifikasi.
  - Pemakaian switch di **admin** baru ter-render saat task layout admin
    (fase admin); komponen sengaja dibuat tanpa dependensi public agar
    siap dipakai saat itu — dipastikan lewat API props-nya.
  - Konten placeholder `meta.*` akan diganti konten final di task
    konten (§14 pending); navbar `nav.*` dipakai task 027.
