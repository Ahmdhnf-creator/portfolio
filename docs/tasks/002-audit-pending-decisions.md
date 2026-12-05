# Task 002 — Audit & Prioritas Pending Decisions untuk Versi Pertama

- **Fase:** 0. Technical Planning
- **Bergantung pada:** 001
- **Spesifikasi PRD:** §14 Pending Decisions; §16.2

## Tujuan

Menghasilkan daftar final mana item **Pending Decision** PRD §14 yang wajib
diputuskan untuk versi pertama, yang ditunda, dan apa yang masih tetap terbuka.

## Persyaratan & aturan dari PRD

- Item teknologi pada §14 Teknologi sebagian sudah diputuskan di §10
  (database, storage, auth, email, hosting, monitoring, Prisma); sisanya
  (strategi optimasi gambar/performa, detail session & device management)
  tetap open.
- Tidak boleh menganggap item pending sebagai keputusan final.

## Lingkup

Grup §14: Konten & Profil; Fitur & Perilaku; Teknologi; SEO. Output:
daftar terfilter (wajib v1 / ditunda / sudah diputuskan).

## Kriteria penyelesaian

- [x] Setiap item §14 diberi status: diputuskan / wajib v1 / ditunda.
- [x] Pemetaan ke task berikutnya (003–018 dst.) jelas.
- [x] Tidak ada item wajib v1 yang belum punya task.

## Verifikasi

Cross-check daftar output vs §14; setiap item tercantum.

## Output (hasil audit)

> Catatan: klasifikasi "wajib v1 vs ditunda" di bawah adalah **rekomendasi
> perencanaan** (ruling) yang bisa dikoreksi pemilik; ini **bukan** berarti
> item sudah diputuskan isinya. Item wajib-v1 tetap butuh keputusan/isian
> pemilik pada task yang dipetakan; saya tidak mengarang isi konten.

### A. Sudah diputuskan (PRD v1.1 §10)

- Database: Supabase PostgreSQL → task 022, 034–039
- ORM: Prisma ORM (schema/client/migrate, pooled vs direct, kompatibel
  Vercel, singleton, tidak menyentuh tabel auth internal) → task 016, 023, 024, 037
- Image storage: Supabase Storage → task 081
- Authentication: Supabase Auth → task 014, 057–066, 091
- Email provider: Resend → task 060, 062, 063
- Hosting/deployment: Vercel → task 032, 102
- Monitoring: built-in logging saja tahap awal → task 098

### B. Wajib versi pertama (belum diputuskan isinya; punya task; butuh pemilik)

**Konten & Profil**
- Education & Experience di About → **003**
- Daftar final Skills + teks Personal Introduction → **004**
- Daftar final Tools & Technologies → **005**
- Teks perkenalan & deskripsi setiap bagian → **006** (dan 004)
- Tagline footer → **006**
- Email, WhatsApp, Instagram, GitHub, LinkedIn → **007**
- File CV final → **008**
- Foto portrait final → **008**

Catatan: item konten ini **tidak memblokir scaffold/database** (PRD §15.4
konten statis di kode; konten project diisi admin), hanya dibutuhkan
sebelum rilis (task 096/099/100/101). Keputusan **butuh pemilik**, tidak
diarang.

**Fitur & Perilaku**
- Detail halaman 404 → **009** (tidak memblokir scaffold; diputuskan task 009)
- Perilaku hapus kategori/subkategori yang dipakai project → **010**
  (**wajib sebelum skema Prisma task 016/037**; mempengaruhi FK)
- Perilaku status setelah dipulihkan dari Archive → **011**
  (**wajib sebelum skema Prisma task 016/035**; mungkin field tambahan)
- Detail layout & urutan dashboard → **012** + wireframe **017**
  (tidak memblokir scaffold; diputuskan sebelum admin UI)
- Detail notifikasi sukses/gagal semua aksi admin → **012** + **074**
  (tidak memblokir; diputuskan sebelum admin features)

**Teknologi**
- Strategi optimasi gambar & performa → **013** (+ **081** upload; sebelum
  fitur gambar; tidak memblokir scaffold)
- Detail session & device management (Supabase Auth; penyimpanan device;
  invalidasi) → **014** (**wajib sebelum auth task 059+**; schema 036/037)

### C. Ditunda (tidak versi pertama)

- **SEO lanjutan** → PRD §11/§14 menunda; hanya metadata dasar task **031/097**.

### D. Catatan terbuka terkait keputusan (bukan item §14 baru; ditutup task)

- §7.5 praktik keamanan detail (password hashing [ditangani Supabase Auth],
  proteksi session/cookie, rate limiting, validasi OTP, invalidasi sesi) →
  task **014, 015, 059–066, 090, 091**.
- §11 monitoring detail → diputuskan built-in logging (**098**).
- **Domain final** tidak tercantum di PRD §14 v1.1 (hosting Vercel diputuskan)
  → keputusan pemilik di task **102**; tidak ditambahkan sebagai item baru.
- **Bahasa konten project** (id/en untuk judul/deskripsi project) tidak
  diputuskan PRD; konten diisi admin; UI dua bahasa; tidak menambah field
  tanpa keputusan → task **055/093**, dicatat ruling, bukan item PRD baru.
- Performa/batas body upload Vercel vs 10MB → task **013/081**.

### Matriks singkat item → status → task

| Item §14 | Status | Task |
|---|---|---|
| Education & Experience | wajib v1 (putuskan) | 003 |
| Daftar final Skills | wajib v1 (putuskan) | 004 |
| Daftar final Tools | wajib v1 (putuskan) | 005 |
| Teks perkenalan & deskripsi | wajib v1 (putuskan) | 006/004 |
| Tagline footer | wajib v1 (putuskan) | 006 |
| Email/WA/IG/GitHub/LinkedIn | wajib v1 (putuskan) | 007 |
| File CV final | wajib v1 (putuskan) | 008 |
| Foto portrait final | wajib v1 (putuskan) | 008 |
| Detail 404 | wajib v1 | 009 |
| Hapus kategori dipakai | wajib v1 (schema!) | 010 |
| Status setelah restore | wajib v1 (schema!) | 011 |
| Layout/alur dashboard | wajib v1 | 012/017 |
| Notifikasi sukses/gagal | wajib v1 | 012/074 |
| Optimasi gambar & performa | wajib v1 | 013 |
| Session & device management | wajib v1 (schema!) | 014 |
| Database | diputuskan | §10 + 022 |
| Image storage | diputuskan | §10 + 081 |
| Auth/session implementation | diputuskan (Supabase Auth) + detail | §10 + 014 |
| Email/OTP provider | diputuskan (Resend) | §10 + 060/063 |
| Hosting/deployment + domain | diputuskan (Vercel) + domain | §10 + 102 |
| Monitoring & error reporting | diputuskan (built-in logging) | §10 + 098 |
| Strategi optimasi gambar | wajib v1 | 013 |
| ORM Prisma | diputuskan | §10 + 016/023/024 |
| SEO lanjutan | ditunda | 031/097 |

### Ruling (executing-plans)

Task 002: klasifikasi status adalah rekomendasi perencanaan; isi keputusan
tetap hak pemilik; tidak ada item §14 yang dianggap final diam-diam;
tidak menambah item pending baru di PRD (domain/bahasa konten hanya
dicatat sebagai tracking task, bukan mengubah PRD).
