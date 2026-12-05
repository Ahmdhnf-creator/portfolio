# Technical Planning — Personal Portfolio Hanif Abqari

Dokumen teknis untuk implementasi. Berdasarkan **PRD v1.1 `docs/PRD.md`**
dan keputusan task **003–014** (`docs/tasks/`). **Bukan** dokumen PRD baru
dan **tidak** mengubah spesifikasi produk. Seluruh detail yang PRD tunda
ke tahap technical planning tercakup di sini.

> Catatan kejujuran: nama API spesifik Supabase Auth (session revocation)
> dan perilaku `next/image` **tidak** diasumsikan; diverifikasi saat
> implementasi (task 059/066/081/082). Item konten pending PRD §14
> (konten, kontak, CV, foto, dsb.) tetap keputusan pemilik; template
> `[...]` di task 004–008 dilengkapi sebelum rilis; tidak ada fakta diarang.

---

## 1. Technology Stack (final, PRD §10.1 + revisi Prisma)

- **Framework:** Next.js (App Router) — **React** — **TypeScript (strict)**
- **Styling:** Tailwind CSS
- **Database:** **Supabase PostgreSQL**
- **ORM:** **Prisma ORM** (§10.2; `schema.prisma`, Prisma Client, Prisma Migrate)
- **Image storage:** **Supabase Storage**
- **Authentication:** **Supabase Auth**
- **Email:** **Resend**
- **Hosting/Deployment:** **Vercel**
- **Monitoring:** **built-in logging saja** tahap awal
- **i18n:** Bahasa Indonesia + English (§8; task 025)
- Tidak menambah teknologi lain di luar ini + dependency yang eksplisit
  ditambah pada task (mis. komponen UI/ikon aset; tidak mengarang).

## 2. Arsitektur Aplikasi

```
src/app/
  [locale]/(public)...   # public site id/en
  [locale]/admin...      # admin (sidebar §4.2; terlindungi server-side)
  api/...                # Route Handlers (auth callback, upload, mutations)
src/components/{public,admin,ui}
src/lib/{db,auth,storage,email,i18n}
src/lib/db.ts            # Prisma Client singleton, server-only
prisma/schema.prisma
prisma/migrations/
```

- **Public website** hanya menampilkan **Published** (§15.5; task 040);
  kategori dinamis (§12.7); featured ≤3 + ordering (§5.3; task 053/080).
- **Admin dashboard** hanya admin terautentikasi; **server-side
  authorization di setiap endpoint/Server Action/Route Handler** (§12.2;
  task 059/090); tidak bergantung pada penyembunyian UI.
- **Server Components / Server Actions / Route Handlers** untuk data;
  **Prisma Client hanya sisi server** (§10.2.4; task 039); tidak ada
  Prisma di client bundle; tidak ada secret ke client (§7.5).
- **Revalidation** otomatis setelah mutation admin (task 042/083).

## 3. Penerapan Pending Decisions (task → keputusan)

- **003** Education/Experience: **tidak tampil v1**; empat bagian §5.2 tetap.
- **004** Skills (4 bidang, tanpa deskripsi panjang) + Personal
  Introduction + teks About: template id/en; data final pemilik.
- **005** Tools & Technologies Icon Grid 4 grup + sumber ikon; template.
- **006** Tagline + kopy id/en lengkap; string PRD dipertahankan; **kata
  dialog PRD §6.3/§6.7 persis**; en draft dikoreksi.
- **007** Kontak Email/WA/IG/GitHub/LinkedIn; kosong→disembunyikan; **tanpa form**.
- **008** CV file + foto portrait; aset pemilik; optimasi task 013.
- **009** 404 standar i18n + Home/Works CTA; `not-found`.
- **010** Hapus kategori dipakai: **tolak sampai kosong + pindahkan**;
  FK **Restrict**; **tidak Cascade/SetNull**; sync filter.
- **011** Restore Archive: **admin memilih Draft/Published**, default
  Draft; **tidak perlu `preArchiveStatus`**; tidak auto-Published.
- **012** Sidebar §4.2 + menu + tidak menambah; notifikasi toast/inline +
  confirm; §12.8; kata dialog persis.
- **013** Optimasi gambar (next/image; sizes; quality ~75–80; WebP/AVIF;
  no-crop; rasio; lazy; Supabase Storage; input §6.5; upload server
  route + direct fallback + batas body Vercel).
- **014** Supabase Auth session/cookie + invalidasi + Remember Me 30d +
  OTP-skip + **Device** table + Resend hooks; no parallel auth; no
  touching auth internals; verify Supabase capabilities.

## 4. Skema Data (ringkas; detail task 016 + `schema.prisma` task 034–037)

Prisma model app (tidak menyentuh tabel internal Supabase Auth §10.2.7):

- **Category** (kategori utama) ↔ **SubCategory** (subkategori; bisa
  pindah kategori; FK Restrict; seed PRD §5.3 task 038).
- **Project**: title, categoryId, subCategoryId?, thumbnail (1 utama),
  description, **status enum Draft/Published/Archived** (Deleted permanen
  lewat hapus), **featured bool + ordering**, timestamps. **Tidak**
  menyimpan tahun/tools/liveURL/GitHub (§5.3). Featured ≤3 ditegakkan
  server (race-safe; task 037/080). Ordering featured→newest (task 053).
- **Admin** (profil app; relasi auth uid; nama/email/foto; preferensi
  **tema** light/dark + **bahasa** id/en tersimpan; **tidak** menyimpan
  password; email verify + session-end logika Supabase).
- **Device** (tabel app; per Admin; nama perangkat, browser, OS, IP,
  lokasi-if-available, waktu login terakhir, isActive; + pengenal sesi).
- Constraint integrity, index, FK behavior task 010; **tidak** menambah
  field produk di luar PRD.

## 5. Backend / Database Architecture (Prisma)

- `datasource db { provider = "postgresql"; url = env("DATABASE_URL");
  directUrl = env("DIRECT_URL") }` (atau nama persis task 016; pastikan
  migrate memakai direct).
- `generator client`; **Prisma Client singleton** hindari banyak instance
  development (§10.3.3); **server-only**.
- **Koneksi:** runtime **pooled** `DATABASE_URL`; **migrasi Prisma
  `DIRECT_URL` direct** (§10.3.1). Supabase pooler vs direct diverifikasi.
- **Kompatibel Next.js + Vercel** (§10.3.2); serverless instantiation.
- **Prisma Migrate** (§10.2.5; task 018/024): dev `migrate dev`; prod
  `migrate deploy`; baseline; tidak menyentuh tabel auth; backup task 018.
- Repository/service layer server (task 039); **authorization** dipanggil
  di sini untuk aksi admin; server validasi semua input.
- **Tidak** menggunakan Prisma untuk mengelola tabel internal Supabase
  Auth (§10.2.7); auth ditangani Supabase Auth.

## 6. Keamanan (PRD §7.5 + §12.2 + §7.1–7.4)

- **Single admin**; tidak ada registrasi pengunjung; email+password;
  **password disimpan Supabase Auth** (hashing ditangani provider); tidak
  menyimpan password di Prisma; perubahan password butuh **password lama**;
  **email baru diverifikasi**; perubahan email/password bisa **akhiri
  sesi perangkat lain**.
- **Session/cookie:** `httpOnly`, `secure`, `sameSite`, **tidak
  di-expose client**; **token/secret tidak ke client**; server verify;
  **invalidasi** (logout 1/all; change email/password; lock); remember
  me ≤30d; **logout tidak kirim email**.
- **OTP login baru** (§7.2): **2 menit**, **maks 5 attempt**, **maks 3
  request/10 menit**, remember-me valid → tidak diminta ulang; validasi
  OTP aman; **Resend**.
- **Forgot password** (§7.3): link email **timed**, **sekali pakai**; Resend.
- **Rate limiting:** akun + **IP**; **lock 15 menit setelah 5 gagal**;
  hitungan reset setelah login berhasil; OTP limits (§7.5).
- **Notifikasi (§7.4; task 063):** login berhasil email setiap kali
  (waktu, perangkat/browser, lokasi IP jika tersedia); gagal ×3 email;
  lock email; **no logout email**; Resend; tidak mengekspos secret.
- **Server-side authorization** semua endpoint pengelolaan (§12.2);
  **dashboard tidak bisa diakses tanpa auth**; input validasi; CSRF/XSS
  dasar; no secret in repo/client/logs.
- Detail spesifik Supabase (session revocation API) diverifikasi versi;
  **tidak mengarang**; **tidak membuat sistem auth paralel**.

## 7. Environment Variables (nama saja; §10.4; tidak ada nilai secret)

```
DATABASE_URL=        # pooled Supabase PostgreSQL runtime
DIRECT_URL=          # direct Supabase PostgreSQL untuk Prisma Migrate
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=   # server-only; TIDAK pernah ke client; nama sesuai app
RESEND_API_KEY=      # Resend server-only
# (NEXT_PUBLIC_* hanya untuk yang memang publik, mis. SUPABASE_URL/ANON; jangan secret)
```

- `.env.example` (nama, tanpa nilai); `.env*` git-ignored (task 021);
  secret hanya env dev/deployment; **tidak ada kredensial di repo**;
  **tidak ada secret client** (§7.5/§10.4). Vercel env untuk production.
- Nama persis dikunci saat task 021/022; tambahan dicatat, tidak mengubah PRD.

## 8. Image Storage (Supabase Storage §10.2.8; §6.5; task 013/081)

- Upload dari perangkat admin; **JPG/JPEG/PNG/WebP**; **≤10MB**; **1
  gambar utama**; validasi server + client; **tolak + notifikasi**;
  replace; hapus terkait saat hapus project; simpan URL Prisma;
  **Supabase Storage**; optimasi next/image task 013; **tidak mengubah
  spesifikasi**; batas body Vercel fallback direct task 013/081.
- **Bukan** menyentuh sistem file project; ini project portfolio gambar.

## 9. Email (Resend §10.2.9; §7.2–7.4; task 060/062/063)

- `RESEND_API_KEY`; OTP; reset password; notifikasi keamanan; **tidak
  menambah notifikasi**; template id/en mengikuti kata; tidak mengekspos secret.

## 10. i18n (§8; task 025 + konten task 006 + 055/093)

- id + en; publik + admin; **browser detection** (id→id, en→en,
  lain→default **en**); **manual persist**; konten + UI dua bahasa;
  **tidak menambah bahasa**; tidak ada string hardcoded satu bahasa;
  kata dialog PRD persis; **konten project**: tidak menambah field tanpa
  keputusan; keputusan task 055 dicatat.

## 11. UI/UX (§9; task 017 + 026 + 043–056 + 067+)

- Clean & Elegant; Colorful & Creative karya; `#FFFFFF`/`#191919`/
  `#777777`; aksen multicolor terarah; **Typography Focus**; **Creative
  Motion** + reduced-motion; Home urutan §5.1; About §5.2; Works §5.3;
  Contact §5.4; Footer §5.5; **navbar Floating Capsule sticky mobile +
  CV + lang**; **sidebar admin §4.2**; **tema light/dark tersimpan**;
  responsive; **aksesibilitas §9.3**; **modal Medium no-crop**;
  konfirmasi dialog; **tidak menambah fitur**.

## 12. Monitoring, Logging, Error (§11; task 092/098)

- **Built-in logging saja tahap awal**; tidak ada **analytics pengunjung**
  (§11); tidak ada pelaporan error terintegrasi; tidak mengekspos secret
  di log; SEO lanjutan ditunda (§11); **tidak mengubah**; **tidak
  menambah**.

## 13. Performance (§12.6; task 013/082/098)

- next/image; sizes; lazy; tidak layout shift; kualitas; kompresi;
  tidak menambah analytics; gambar tidak di-crop di modal; kartu rasio.

## 14. Hosting & Deployment (Vercel; task 032/102; §14)

- **Vercel**; Next.js build; env; Prisma generate + `migrate deploy`;
  kompatibel serverless; built-in logging; **domain final keputusan
  pemilik** (tidak ditambah PRD); **tidak menambah**; production smoke.

## 15. Tahapan Implementasi (PRD §16 + task list)

PRD §16; per-task `docs/tasks/001..102`. Khususnya: **konfigurasi Prisma
(schema/client/migrate, koneksi pooled+direct) selesai sebelum fitur
database** (§16.4; task 015→016→018→023→024→034+); scaffold; skema;
public; admin auth; admin; kategori; archive; hardening; konten;
**pengujian acceptance §13 + §12 sebelum deployment** (§16.7); deploy.

## 16. Pending Decisions (setelah ini)

- Konten pending PRD §14 (task 004–008 template → data final pemilik;
  task 096) — **tidak mengarang**.
- **Domain final** (task 102).
- **Bahasa konten project** (task 055/093) — tidak menambah field PRD.
- **Pending PRD §14 fitur yang tidak terkait tech** tetap (009–014 sudah
  diputuskan; §14 konten tetap).
- **Tidak ada pending teknis baru** di luar catatan verifikasi
  implementasi (Supabase API versi; perilaku next/image).

## 17. Non-Functional & Acceptance (§12 + §13 + §16.7)

Semua §12 (responsive, security, data integrity, usability, localization,
performance, maintainability, reliability) + **seluruh §13** dipenuhi;
**pengujian acceptance sebelum deployment** (task 099/100/101); **tidak
menambah fitur**; **tidak mengubah spesifikasi**.
