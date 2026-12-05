# Prisma Schema + API/Server Actions — Desain (task 016)

> **Dokumen desain**, bukan implementasi kode repo. Tidak membuat
> `schema.prisma` di sini (dibuat task 023 + model task 034–037), tidak
> menambah fitur, tidak menambah teknologi, **tidak mengubah spesifikasi
> PRD**. Berdasarkan PRD v1.1 §10 + task **010/011/014/015**. Nama field
> adalah keputusan implementasi; produk/aturan tetap PRD. **Tidak
> mengarang.** Prisma **tidak** mengelola tabel internal Supabase Auth
> (§10.2.7); auth = Supabase Auth.

## 1. Konfigurasi `schema.prisma`

```prisma
generator client {
  provider = "prisma-client-js"   // atau "prisma-client" sesuai versi; diverifikasi task 023
}

datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")   // pooled runtime (§10.3.1; task 022/023)
  directUrl = env("DIRECT_URL")     // direct untuk Prisma Migrate (§10.3.1; task 024)
}
```

- **Prisma Migrate** (§10.2.5; task 018/024); prod `migrate deploy`.
- **Prisma Client singleton server-only** (§10.3.3; task 023/039); hindari
  banyak instance dev; **tidak di client** (§10.2.4/§12.2).
- **Kompatibel Next.js + Vercel** (§10.3.2; task 032).
- Migrasi **hanya skema app**; **tidak menyentuh tabel internal Supabase
  Auth** (§10.2.7). **`DIRECT_URL`** direct vs **`DATABASE_URL`** pooled.
- Semua mutation admin **server-side authorization** (task 059/090).

## 2. Enum

```prisma
enum ProjectStatus { DRAFT PUBLISHED ARCHIVED }   // Deleted permanen via hapus (§6.3); tidak status kelima
```

(Archive restore keluar dari ARCHIVED ke DRAFT/PUBLISHED admin pilih task
011/089; **tidak perlu `preArchiveStatus`**.)

## 3. Model (ringkas; relasi; integritas)

> **Tidak menambah field produk di luar PRD.** Field teknis (`id`,
> timestamps, `slug`, `order`, URL storage, dll.) adalah implementasi.
> Saya tandai `[desain]` pilihan teknis, bukan klaim PRD. Tidak ada
> tahun/tools/liveURL/GitHub project (§5.3).

### Category (kategori utama; dinamis §6.4/§12.7)

```
Category {
  id            String   @id @default(cuid())
  name          String   @unique
  slug          String   @unique            // [desain]
  order         Int      @default(0)       // [desain] urutan filter; tidak mengubah produk
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  subCategories SubCategory[]
  projects      Project[]
}
```

- **Hapus kategori utama:** **Restrict/NoAction** bila masih dipakai
  (task 010); tolak sampai subkategori + project dipindahkan; **tidak
  Cascade/SetNull**. Admin bisa memindahkan subkategori (§6.4/086).

### SubCategory (subkategori; dinamis; bisa pindah kategori §6.4)

```
SubCategory {
  id         String   @id @default(cuid())
  name       String
  slug       String   // [desain]
  order      Int      @default(0)
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt
  categoryId String
  category   Category @relation(fields: [categoryId], references: [id], onDelete: Restrict, onUpdate: Cascade)
  projects   Project[]
  @@unique([categoryId, slug])   // [desain]
  @@index([categoryId])
}
```

- **Hapus subkategori dipakai project:** **Restrict** + tolak (task 010);
  pindahkan project dulu. **Pindahkan subkategori ke kategori lain**
  (§6.4/086) update `categoryId`; filter sync (042).

### Project (§5.3 + §6.2 + §6.5; hanya Published public)

```
Project {
  id             String        @id @default(cuid())
  title          String
  slug           String        @unique           // [desain]; tidak menambah produk; tidak menampilkan di modal
  description    String        // deskripsi singkat (§5.3); 1 bahasa apa adanya; UI id/en; keputusan bahasa task 055
  thumbnailUrl   String        // SATU gambar utama (§5.3/§6.5); sama kartu+modal; Supabase Storage; nullable sampai diisi? [lihat catatan]
  thumbnailKey   String?       // [desain] key storage untuk hapus; tidak produk
  categoryId     String
  category       Category      @relation(fields: [categoryId], references: [id], onDelete: Restrict, onUpdate: Cascade)
  subCategoryId  String?       // PRD: kategori + subkategori filter; project wajib kategori utama; subkategori... [lihat catatan]
  subCategory    SubCategory?  @relation(fields: [subCategoryId], references: [id], onDelete: Restrict, onUpdate: Cascade)
  status         ProjectStatus @default(DRAFT)
  featured       Boolean       @default(false)
  featuredOrder  Int?          // [desain] ordering featured; tidak mengubah produk; max3 task 080
  publishedAt    DateTime?     // [desain] untuk ordering non-featured terbaru; tidak menampilkan tahun §5.3
  createdAt      DateTime      @default(now())
  updatedAt      DateTime      @updatedAt
  @@index([status, featured, featuredOrder])
  @@index([status, publishedAt])
  @@index([categoryId, status])
  @@index([subCategoryId, status])
}
```

**Catatan kejujuran/schema:**
- **thumbnail satu gambar utama wajib** untuk project tayang; saat
  create, thumbnail wajib (§6.2 form + §5.3). Di DB dibuat **wajib**
  bila implementasi menegakkan; skema kontrak di task 034–037 final.
  Tidak diarang.
- **subkategori:** PRD mewajibkan kategori utama + subkategori filter;
  project punya kategori utama; subkategori project nullable bila tidak
  semua project punya subkategori. **Keputusan wajib-subkategori-project
  di task 035/076** (tidak diarang); tidak menambah aturan PRD.
- **ordering:** featured dulu + non-featured terbaru (§5.3). `featuredOrder`
  desain; "terbaru" pakai `publishedAt ?? createdAt`. **Tidak menampilkan
  tahun** (§5.3) — field `publishedAt` hanya ordering, bukan tampil.
- **featured ≤3** server + race-safe (task 037/080); tidak hanya UI.
- **hapus project** permanen + hapus gambar storage terkait (task 015);
  tidak tabel soft-delete Deleted (§6.3 Deleted permanen).

### Admin (profil app; **bukan** tabel auth internal; satu admin §15.2)

```
Admin {
  id            String   @id @default(cuid())
  authUserId    String   @unique            // relasi ke Supabase Auth uid; **tidak** FK ke tabel auth Prisma
  name          String
  email         String   @unique             // email di-verifikasi Supabase; **password tidak disimpan di sini** (§10.2.7/§6.8)
  photoUrl      String?                      // foto profil admin; Supabase Storage; bukan foto project
  photoKey      String?
  theme         String   @default("light")   // "light" | "dark" tersimpan §6.1
  language      String   @default("id")     // "id" | "en" tersimpan §6.1/§8
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  devices       Device[]
}
```

- **Password/email verification/session** ditangani **Supabase Auth**;
  tidak menyimpan password; perubahan email/password akhiri sesi lain
  (§6.8 task 071/072 + task 014/066). **Prisma tidak mengelola tabel
  auth internal.**

### Device (task 014; tabel app; §6.9; bukan tabel auth internal)

```
Device {
  id             String    @id @default(cuid())
  adminId        String
  admin          Admin     @relation(fields: [adminId], references: [id], onDelete: Cascade)
  sessionRef     String?   // pengenal sesi (dari Supabase) untuk invalidasi; **bukan** token secret storage; tidak expose client
  deviceName     String?   // nama perangkat
  browser        String?
  os             String?   // sistem operasi
  ip             String?
  approxLocation String?   // perkiraan lokasi **jika tersedia**; tidak diarang
  lastLoginAt    DateTime  // waktu login terakhir
  isActive       Boolean   @default(true)
  createdAt      DateTime  @default(now())
  updatedAt      DateTime  @updatedAt
  @@index([adminId, isActive])
}
```

- Sumber data dicatat saat login (UA parse; IP; lokasi-if-available).
- **Aksi §6.9:** logout satu perangkat; logout semua perangkat lain +
  invalidasi (task 066/073); tidak menambah. **Token tidak disimpan
  plaintext untuk expose**; tidak membuat auth paralel; tidak mengarang
  API Supabase (verify task 059/066).

### Media (Supabase Storage; tidak Prisma file blob)

Gambar disimpan **Supabase Storage** (§10.2.8); Prisma hanya menyimpan
URL/key. Tidak ada tabel file di Prisma. Tidak menambah.

## 4. FK behavior (ringkas; task 010 + 037)

- project→category/subCategory: **Restrict** (hapus kategori dipakai
  ditolak); **tidak Cascade**; **tidak SetNull**.
- subCategory→category: **Restrict**; pindahkan subkategori eksplisit.
- device→admin: **Cascade** hanya data tracking per admin app (tidak
  menyentuh auth); **tidak** menambah.
- update references `Cascade` aman untuk id stabil; default no-op.

## 5. API / Server Actions contract (server-side; authz task 059/090)

Semua action server; **tidak ada Prisma di client**; **setiap aksi admin
memverifikasi session + admin**; input divalidasi; output typed; feedback
(task 074); revalidate (042/083); **tidak menambah fitur**; nama signature
konsisten task 039. Bentuk return konvensional `{ ok, data?, error? }`.
**Tidak mengarang error spesifik luar.**

### Project
```
createProject(input: ProjectCreateInput): Promise<Result<Project>>
  // title, categoryId, subCategoryId?, thumbnail(upload), description, status, featured; validasi; featured≤3; authz; revalidate
getProjectForAdmin(id): Promise<Project | null>
listProjectsAdmin(query?): Promise<Project[]>          // semua status; tidak ada search nama
listPublishedPublic(query: { categoryId?; subCategoryId? }): Promise<Project[]>
  // hanya PUBLISHED; ordering featured→newest; featured≤3; no-search
getPublishedById/slug(idOrSlug): Promise<Project | null>  // hanya PUBLISHED public
updateProject(id, input: ProjectUpdateInput): Promise<Result<Project>>
setProjectStatus(id, status): Promise<Result<Project>>   // Draft/Published/Archived; revalidate; tidak status lain
setFeatured(id, featured): Promise<Result<Project>>      // max3 server; race-safe
deleteProject(id): Promise<Result<{ id }>>               // permanen + hapus storage; dialog konfirmasi UI; revalidate
// admin stats:
getDashboardStats(): Promise<{ total; published; draft; archived; recent: Project[] }>  // §6.1; tidak analytics
```

### Category
```
listCategories(): Promise<Category[]>                    // publik + admin; dinamis
listCategoriesWithSubCategories(): Promise<...>
createCategory(input): Promise<Result<Category>>
updateCategory(id, input): Promise<Result<Category>>
deleteCategory(id): Promise<Result<...>>                 // Restrict + tolak bila dipakai task 010; sync
createSubCategory(input): Promise<Result<SubCategory>>
updateSubCategory(id, input): Promise<Result<SubCategory>>
deleteSubCategory(id): Promise<Result<...>>              // Restrict + tolak bila dipakai
moveSubCategory(id, toCategoryId): Promise<Result<SubCategory>>  // §6.4; sync
```

### Archive
```
listArchived(): Promise<Project[]>                       // §6.6
restoreFromArchive(id, targetStatus: 'DRAFT'|'PUBLISHED'): Promise<Result<Project>>  // admin pilih task 011; default DRAFT; revalidate
```

### Admin profile & account
```
getAdminProfile(): Promise<Admin>
updateAdminProfile(input: { name?; email?; photo? }): Promise<Result<Admin>>  // email verify; session-end logic; authz
changePassword(input: { currentPassword; newPassword }): Promise<Result>       // Supabase; password lama; session-end others; tidak simpan
setTheme(theme: 'light'|'dark'): Promise<Result>          // persist §6.1
setLanguage(lang: 'id'|'en'): Promise<Result>             // persist §6.1/§8
```

### Auth (delegasi Supabase Auth; tidak membuat paralel; §7.1–7.4)
```
login(email, password, rememberMe): ...        // Supabase; OTP login baru task 060; remember≤30d; rate-limit/lock task 064; notifikasi 063; device 014
requestOtp(...): ...                           // 2m; 5 attempt; 3/10m; Resend
verifyOtp(...): ...
logout(): ...                                  // dialog; invalidasi; no email
logoutDevice(deviceId): ...                    // §6.9; invalidasi
logoutAllOtherDevices(): ...                   // §6.9
requestPasswordReset(email): ...               // link email timed once; Resend
resetPassword(token, newPassword): ...
listDevices(): Promise<Device[]>               // §6.9
```

(Authz server-side; session verify; **tidak** mengarang nama API
Supabase; verify versi task 059/066; **tidak** menyentuh tabel auth
internal.)

### Media (Supabase Storage; §6.5; task 081)
```
uploadThumbnail(file): Promise<Result<{ url; key }>>   // server validasi JPG/JPEG/PNG/WebP ≤10MB; 1 utama; Supabase Storage; tolak+notify; fallback direct task 013
replaceThumbnail(projectId, file): ...
removeThumbnail(...): ...
```

## 6. Keputusan & catatan kejujuran

- **Featured ≤3 + ordering** konsisten; **status** konsisten; **FK
  Restrict** task 010; **restore** task 011; **Supabase Auth boundary**
  task 014; **Pooled `DATABASE_URL` vs `DIRECT_URL`** §10.3.1; **Next.js
  + Vercel** §10.3.2; **singleton** §10.3.3; **tidak mengelola auth
  internal** §10.2.7; **tidak menambah fitur/field produk**; **tidak
  mengarang API Supabase/next-image**; **`[desain]`** = pilihan teknis
  implementasi, bukan klaim PRD.
- Konsisten dengan task **034** (Category/SubCategory), **035**
  (Project), **036** (Admin), **037** (integritas), **039** (repository),
  **015**, **018**, **023/024**, **059/090**. Field final dikunci saat
  task 034–037; bila pending task 055 (bahasa konten) nanti diputuskan
  akan dicatat, tidak diarang sekarang.
