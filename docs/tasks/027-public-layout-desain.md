# Task 027 — Layout Publik + Tipografi + Warna + Responsive Shell

- **Fase:** 1. Scaffold
- **Bergantung pada:** 019, 026
- **Spesifikasi PRD:** §9.1; §9.2

## Tujuan

Layout publik global + sistem tipografi + palet sesuai **Clean & Elegant /
Typography Focus**, area karya **Colorful & Creative**, `#FFFFFF`/`#191919`/
`#777777`, aksen multicolor terarah; responsive desktop/tablet/mobile;
font ter-setup.

## Kriteria penyelesaian

- [x] Layout + container; breakpoint responsif.
- [x] Token warna + tipografi; tidak membuat warna produk baru di luar keputusan.
- [x] Hero Typography Focus siap (task 044).

## Verifikasi

Render ketiga breakpoint; kontras memadai (§9.3).

## Keputusan & temuan (task 027)

- **`src/app/globals.css` ditata ulang** (membersihkan scaffold):
  - Token §9.1 dipertahankan (`--color-ink #191919`, `--color-muted
    #777777`, `--color-surface #ffffff`); variabel scaffold
    `--background/--foreground` (#171717 — di luar keputusan PRD)
    **dihapus**; `body` kini `background: surface`, `color: ink`,
    `font-family: var(--font-sans)` = **Geist** (sebelumnya memakai
    Arial bawaan scaffold).
  - **Auto-dark `prefers-color-scheme` dihapus**: PRD §9.1 menetapkan
    latar #FFFFFF dan tidak ada tema gelap untuk public; dark theme ada
    di **admin sebagai toggle eksplisit (§6.1)**. Karena itu ditambahkan
    **`@custom-variant dark (&:where(.dark, .dark *))`** — variant
    `dark:` kini hanya aktif bila class `.dark` dipasang (toggle admin
    nanti); sebelumnya variant itu mengikuti OS dan akan dipakai saat
    admin theme. Tidak ada warna produk baru di luar keputusan (§9.1 +
    ruling task 026: merah danger).
- **Sistem tipografi (token `--text-*` Tailwind 4)** — layaknya type
  scale Clean & Elegant: `text-display` `clamp(2.75rem, 7vw, 5rem)`
  (lh 1.03, tracking −0.03em), `text-h1/h2/h3` (clamp responsive),
  `text-lead` (1.125rem/1.75). **Hero Typography Focus task 044 tinggal
  memakai `text-display`** — ukuran sudah responsive lintas breakpoint.
- **Container shell**: utility `@utility page-container` — `max-width:
  72rem` (ruling: lebar konten publik 1152px), padding `1.25rem` mobile
  → `2rem` ≥48rem; dipakai `<main>` di root layout (§9.2). Section/
  halaman berikutnya memakai utility yang sama.
- **Root layout**: children kini dibungkus `<main className="page-container
  …">` (semantic + shell responsif global). Header (language switch
  sementara) dibiarkan — task 028 menggantinya dengan navbar capsule.
- **Halaman home**: template scaffold Next diganti **placeholder minimal**
  yang memakai `text-display` + `text-lead` + teks dictionary
  (`meta.title`/`meta.description`, placeholder §14) — mendemokan sistem
  tipografi tanpa fakta baru; **Hero sesungguhnya = task 044** (§5.1:
  nama/posisi/CTA sudah di PRD).
- **Verifikasi nyata (Edge headless, 3 breakpoint):**
  - Screenshot `/en` pada **1440×900**, **768×1024**, **390×844**
    (disimpan di `.next/verify/` — gitignored) dan **diperiksa visual**:
    - Desktop: display 80px (clamp maks), ter-center dalam container
      1152px (mulai ±176px dari tepi = margin auto + padding).
    - Tablet: ±54px (7vw), padding 32px, tanpa overflow.
    - Mobile: 44px (clamp min), padding 20px, language switch tetap
      muat, teks tidak terpotong.
  - `lint`, `typecheck`, `format:check`, `build` **hijau**.
- **Kontras (§9.3), dihitung dari token:**
  - `#191919` di atas `#FFFFFF` = **17.6:1** (AAA) — teks utama.
  - `#777777` di atas `#FFFFFF` = **4.48:1** — di ambang AA (4.5) untuk
    teks normal; warna ini **diwajibkan eksplisit §9.1** sebagai teks
    sekunder sehingga tidak diubah; dipakai untuk hint/teks sekunder,
    sedangkan teks utama selalu `#191919` (AAA). Jujur dicatat di sini.
  - Teks putih di atas `#191919` = 17.6:1; di atas merah danger
    `red-600` = 4.85:1 (AA).
- **Catatan:** screenshot memakai Edge headless **bawaan Windows**
  (tooling verifikasi, bukan dependensi project — tidak menambah
  teknologi di luar PRD). Logo "N" pojok kiri bawah pada screenshot
  adalah indikator dev mode Next (tidak ada di production).
