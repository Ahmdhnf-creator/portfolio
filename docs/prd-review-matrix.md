# Review Akhir vs PRD (Task 101)

Matriks requirement → implementasi → bukti. Sumber kebenaran perilaku:
`docs/PRD.md` (v1.1). Bukti = test otomatis di repo (`bun run verify`,
208+ test) kecuali dinyatakan inspeksi kode. Status jujur: **Hijau** =
terbukti test/build; **Pending pemilik** = menunggu nilai dari pemilik
(Task 096) atau deployment (Task 102); **Belum terverifikasi live** =
butuh browser/DB/Supabase/production nyata.

## §12 Non-Functional Requirements

| # | Requirement | Implementasi | Bukti | Status |
|---|---|---|---|---|
| 1 | Responsive desktop/tablet/mobile | Container fluid, grid mobile-first, navbar hamburger, sidebar admin | SSR responsive tests (094: Navbar/Footer/modal/AdminLayout/forms) | Hijau (statis); live browser belum |
| 2 | Security: dashboard admin-only | Proxy verifikasi sesi + strip header tamper; `requireAdmin` server di semua mutasi | `src/proxy.test.ts`, audit 090 | Hijau |
| 3 | Data integrity konsisten | FK `Restrict`, FK komposit `(subCategoryId, categoryId)`, Featured race-safe maks 3, validasi server+DB | Repo tests 083/087/100, skema+migrasi | Hijau (DB live belum) |
| 4 | Usability alur mudah dipahami | Pola list+detail, form berlabel, dialog konfirmasi, toast konsisten | Component tests 067–089 | Hijau |
| 5 | Localization id + en | Dictionary lengkap 236 keys ×2, deteksi browser + persist | `admin.test` parity, proxy locale tests (093) | Hijau |
| 6 | Performance gambar | `next/image` sizes/quality/lazy, upload ≤10MB server-revalidated | Card/modal tests (082) | Hijau |
| 7 | Maintainability dinamis | Kategori/subkategori/project CRUD admin, tanpa daftar statis hardcoded | Tasks 039/041/075–086 | Hijau |
| 8 | Reliability: feedback jelas | Toast sukses/gagal 5000ms, inline errors, dialog destruktif | `AdminFeedback.test` (074) | Hijau |

## §13 Public Website (evidence Task 099)

Semua 13 item terpetakan ke bukti test/build/inspeksi di commit `366a056`
(`public-projects-acceptance.test` untuk Published-only, filter,
Featured-first/maks-3, ordering terbaru. Revisi pemilik pasca-099:
filter Works diganti 3 tile kategori menyamping (Graphic Design,
Web Development, UI Design; dicocokkan dinamis ke kategori DB),
klik tile menampilkan project kategori itu (`WorksCategoryNav`). modal/card/navbar/footer/
language/proxy tests). Pengecualian jujur: tombol Download CV dihapus
dari navbar pada redesign Task 2 (tidak ada dalam desain; file CV
pemilik masih pending).

## §13 Admin Dashboard + Authentication & Security (evidence Task 100)

Semua item terpetakan di commit `7205610` (proxy redirect, login/logout,
CRUD, upload, status, restore, kategori, Featured guard langsung,
statistik, tema/bahasa, dialog, profil/perangkat, OTP + TTL 2 mnt,
rate-limit/lock 5×15 mnt, remember-me ≤30 hari, reset token, notifikasi,
logout perangkat/sesi lain). §12 tercakup baris di atas.

## §14 Pending Decisions — status akhir

Keputusan (ruling) **semua resolved** di task 002–014; nilai konten
milik pemilik terlihat di bawah.

| Item §14 | Keputusan | Diimplementasikan | Status |
|---|---|---|---|
| Education/Experience di About | Tidak tampil v1 (003) | About hanya intro/skills/tools/portrait | Hijau |
| Daftar final Skills | Template 004, nilai pemilik | Item terisi (copy disusun, dapat disesuaikan pemilik) | Terisi 2026 (096 lanjutan) |
| Daftar final Tools | Template 005, nilai pemilik | Item terisi (nama tool umum) | Terisi 2026 (096 lanjutan) |
| Teks perkenalan/deskripsi | Template 004/006, nilai pemilik | Copy final id+en terisi | Terisi 2026 (096 lanjutan) |
| Tagline footer | Template 006, nilai pemilik | `footer.tagline` terisi id+en | Terisi 2026 (096 lanjutan) |
| Email/WhatsApp/IG/GitHub/LinkedIn | Template 007; kosong = tersembunyi | `social-channels.ts` hide placeholder | Pending pemilik (096) |
| File CV final | Template 008; tanpa file palsu | (Redesign Task 2: tombol CV dihapus dari navbar per desain; file tetap pending) | Pending pemilik (096) |
| Foto portrait final | Template 008; tanpa aset palsu | (Redesign Task 1/3: foto pemilik di `public/design/`) | Hijau |
| Detail 404 | Teks final 009 | `global-not-found` id+en (030) | Hijau |
| Hapus kategori terpakai | Tolak sampai kosong, `Restrict` (010) | Repo + FK DB (084/085/087) | Hijau |
| Status setelah restore | Admin pilih Draft/Published, default Draft (011) | Restore action + form (089) | Hijau |
| Layout/alur dashboard | Sidebar saja, urutan menu §4.2 (012) | `AdminLayout` + halaman 067–089 | Hijau |
| Notifikasi sukses/gagal | Toast + inline + konfirmasi (012) | `AdminFeedback` (074) | Hijau |
| Strategi optimasi gambar | `next/image`, sizes, q75, lazy; server upload ≤10MB (013) | Card/modal/config (082) | Hijau |
| Session & device Supabase Auth | Device tracking + revocation lokal/others (014) | 059–066, 073 | Hijau |
| SEO lanjutan | Ditunda | Metadata dasar saja (031/097) | Hijau (by deferral) |

Teknologi §10 (PostgreSQL, Prisma, Storage, Auth, Resend, Vercel,
built-in logging) sudah final di PRD dan tidak lagi pending.

## Scope inventory (no scope creep)

- Route produk terdaftar di build: publik (home satu halaman + works
  terpisah ×2 locale; about/contact dihapus pada redesign — lihat
  section deviasi), auth admin (login/forgot/reset), dashboard admin
  (index/projects/create/edit/categories/archive/profile). `/dev/ui`
  adalah demo dev-only (404 di production).
- Dependency runtime persis: `next`, `react`, `react-dom`,
  `@prisma/client`, `@prisma/adapter-pg`, `server-only` (dikunci test
  audit 098). Tidak ada analytics, error-reporting, atau fitur di luar PRD.
- Tidak ada status `Deleted` (hapus = hard delete), tidak ada pencarian
  nama project, tidak ada menu admin di luar sidebar §4.2.

## Redesign satu halaman — deviasi dari PRD

Desain pemilik (`docs/design/`) bersifat mutlak: copy ditranskripsikan
verbatim (satu-satunya revisi pemilik: `PROCCES` → `PROCESS`), locale
`id` = terjemahan setia. Deviasi berikut dicatat sesuai mandat; PRD
tidak diubah. Admin tidak disentuh.

| # | Deviasi / keputusan | Detail | Status |
|---|---|---|---|
| 1 | Form kontak fungsional (PRD: tidak memakai form kontak) | Pilihan pemilik opsi 1: `InquiryForm` → server action `contact-inquiry/actions.ts` → Resend (pola env-gated `security-notifications.ts`); penerima = email akun admin dari DB (`prisma.admin.findFirst`). Bila `RESEND_FROM_EMAIL`/`RESEND_API_KEY` belum disetel pemilik, action gagal graceful `{ok:false}`. Anti-spam honeypot saja (tanpa tabel rate-limit; migrasi di luar scope). | Hijau (statis); email live belum |
| 2 | Route `/about` dan `/contact` dihapus, tanpa redirect | Konten menjadi section satu halaman (`/{locale}#about`, `#contact`); situs belum terbit sehingga tidak ada redirect; semua tautan internal diperbarui ke anchor. `/works` tetap halaman terpisah, dijangkau dari "MORE FEATURED WORK". | Hijau |
| 3 | Section Expertise + daftar Skills/Tools About + Download CV navbar dihapus | Tidak ada dalam desain; key dictionary dipertahankan di JSON (tidak dirender). | Hijau (by design-absolute) |
| 4 | Font publik Big Shoulders + Poppins | `next/font/google` (`Big_Shoulders`, `Poppins`) hanya untuk situs publik via `.public-site`/`.font-display`; `body` tetap Geist (`var(--font-sans)`), admin terisolasi. | Hijau |
| 5 | Foto pemilik di `public/design/` | `hero/about/footer-portrait.webp`, logo tools, `arrow.png` (dioptimasi di luar toolchain repo). | Hijau |
| 6 | Kanal sosial Threads ditambahkan | Nilai URL masih pending pemilik → tersembunyi (`social-channels.ts`), tanpa tautan rusak. | Pending pemilik |
| 7 | Ejaan verbatim desain dipertahankan | Placeholder form "Select Your Budjet" dan "…Requirments..." (ditandai untuk pemilik); label+heading Workflow duplikat persis Featured; kedua header kolom footer "PAGES"; blok nama/tagline footer dihapus, copyright dipertahankan. | Hijau (by design-absolute) |
| 8 | Konten pending pemilik tetap tersembunyi | Nilai URL sosial, file CV, gambar OG, dan daftar opsi dropdown (`projectTypes`/`budgets` = `[]` → select tidak dirender). | Pending pemilik |
| 9 | TalkMiniForm footer | Mini-form footer hanya mengarahkan ke `#contact` (`preventDefault` + hash); tidak mengirim data apa pun. | Hijau |

Verifikasi redesign: SSR test saja (kelas responsif 1440/768/390,
keyboard/aria, tidak ada klaim piksel/browser, DB live, email live,
atau production). Featured tetap Published-only, maks 3, terbaru dulu.

## Belum terverifikasi (jujur)

- Browser nyata (keyboard/screen-reader manual, piksel 1440/768/390,
  sticky-scroll, klik modal) — tidak ada tooling browser di environment.
- PostgreSQL/Supabase/Resend live (migrasi pending 2, storage, email).
- Production + domain final — Task 102.
- Konten final pemilik (Task 096): teks `[...]` di messages sudah terisi
  id+en (test 093 kini melarang placeholder tersisa); yang masih pending
  pemilik hanya aset/tautan: file CV, nilai kanal sosial, opsi dropdown
  form kontak, dan env Resend (`RESEND_FROM_EMAIL`).
