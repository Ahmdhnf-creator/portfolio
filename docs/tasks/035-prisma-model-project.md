# Task 035 — Prisma Model Project + Status + Featured + Thumbnail + Ordering + Migration

- **Fase:** 2. Skema Database Prisma
- **Bergantung pada:** 011, 016, 024, 034
- **Spesifikasi PRD:** §5.3; §6.2; §6.3; §6.5; §12.3

## Tujuan

Model Prisma **Project**: judul, kategori utama + subkategori, **thumbnail
satu gambar utama**, deskripsi singkat, **status enum Draft/Published/
Archived** (+ Deleted permanen lewat hapus), **featured** + ordering,
timestamps; form awal PRD (Project Title, Category, Thumbnail, Description;
§6.2) + subkategori (§5.3); **tidak** menyimpan tahun/tools/live URL/GitHub
karena tidak ditampilkan (§5.3); tidak menambah field produk.

## Persyaratan & aturan dari PRD

- Satu gambar utama per project (§5.3/§6.5); gambar sama kartu + modal.
- Featured ≤3 ditegakkan aplikasi (§6.2) + konsisten (§12.3).
- Ordering: featured dulu, non-featured terbaru (§5.3); guard di server.
- Data keputusan task 011 (simpan status sebelum archive bila perlu).

## Kriteria penyelesaian

- [x] Model + enum + relasi kategori + constraint + index; migration.
- [x] Kontrak field konsisten task 016.

## Verifikasi

CRUD dasar via Prisma Client; ordering query sesuai.

## Keputusan & temuan (task 035)

- **`prisma/schema.prisma`.**
  ```prisma
  enum ProjectStatus { Draft Published Archived }

  model Project {
    id String @id @default(cuid())
    title String
    categoryId String
    subCategoryId String?
    thumbnail String
    description String
    status ProjectStatus @default(Draft)
    featured Boolean @default(false)
    createdAt DateTime @default(now())
    updatedAt DateTime @updatedAt

    category Category @relation(..., onDelete: Restrict)
    subCategory SubCategory? @relation(..., onDelete: Restrict)

    @@index([categoryId])
    @@index([subCategoryId])
    @@index([status, featured, createdAt])
  }
  ```
- **Field contract task 016 + PRD match:**
  `Project`, `ProjectStatus`, `title`, `categoryId`, `subCategoryId`,
  `thumbnail`, `description`, `status`, `featured`, `createdAt`,
  `updatedAt`, `category`, `subCategory`, `Category.projects`,
  `SubCategory.projects`. Required **title + one `thumbnail` +
  description + Category**; optional `subCategoryId`; IDs `cuid`.
  Form awal PRD Project Title/Category/Thumbnail/Description + PRD
  subkategori; **subcategory can move** not this task.
  **No `Deleted`;** permanent delete removes row. **No year, tools,
  liveURL/GitHub;** no extra product fields.
- **Status:** `Draft`, `Published`, `Archived`, default `Draft`.
  **Restore Archived** no `statusBeforeArchive`; admin picks Draft/
  Published per task 011. **Featured** bool default false; **ordering**
  no separate `featuredOrder` field: query `featured DESC, createdAt
  DESC`; featured dulu then non-featured newest; **non-featured newest
  order `createdAt DESC`.** **Featured ≤3 NOT DB check in task 035;**
  server consistency + race-safe checks **task 037 + task 080**.
- **Category + SubCategory FK `onDelete: Restrict`;** not `Cascade`, not
  `SetNull`, not auto-move. Both restricted by project; Category also
  restricted by subcategory; SubCategory parent `Restrict` task034.
  `subCategoryId` optional doesn't mean broken; no `onDelete` `SetNull`.
  **Category/subcategory consistency** (SubCategory `categoryId` matching
  Project `categoryId`, moving project + subcategory safe, clearing
  subCategory, move subCategory category + project updates + empty
  delete) **followup task 037**; not faked here.
- **Indexes:** `categoryId`, `subCategoryId`, `[status, featured,
  createdAt]`. `id` PK; FKs generated; no redundant `featured`-only /
  `createdAt`-only index added.
- **Migration** `prisma/migrations/20261208151206_project/migration.
  sql`; `CREATE TYPE ProjectStatus`; `CREATE TABLE Project`; `timestamp(3)`;
  FK `ON DELETE RESTRICT`; ON UPDATE CASCADE generated + not delete;
  created + applied. `migrate dev --name project`. No reset, no db push,
  no force reset, no seed, no migrate reset, no production `migrate
  deploy`.
- **Database safety:** no app data before; `Category`, `SubCategory`
  empty; `Project` absent; no pending migration; `_prisma_migrations`
  first migration applied; auth + storage read-only checks; currently
  test DB + no separate production confirmation claimed.
- **Tests:** transactional/scenario test + cleanup + leftover scan.
  - **CRUD** `create`, `findUniqueOrThrow`, `update`, permanent
    `delete`, fields + relation `include category + subCategory`,
    `thumbnail`, `description`, status, `featured`, `createdAt`,
    `updatedAt`.
  - **FK restrict** `Category` + `SubCategory` delete while Project
    references → `P2003`/`P2014` rejection; no cascade + no `SetNull`
    + no auto-move; no project relation loss; delete allowed when empty.
  - **Ordering query** 3 featured (old/mid/new `createdAt`) + one newer
    non-featured; result `featured-new`, `featured-mid`, `featured-old`,
    `nonfeatured-newest`. Featured count max3 not tested DB.
  - `subCategory` optional test.
  - **No test035 leftovers;** cleanup + verify; no test value committed.
  - Harness test output initially failed because generated client wasn't
    regenerated after `migrate dev`, then `prisma generate`, test-side
    marker scan, cleanup, full test green. No production code issue.
- **Final** `bun run verify` + `npm run verify`, `prisma format`,
  `validate`, `generate`, `migrate status`, read-only diff, typecheck,
  test, build, secret scan, `git diff --check`.
- **Scope:** no seed (**038**); no repository/service layer (**039+**);
  no Featured application guard (**037/080**); no rendered public pages;
  no Supabase Storage upload; no `migrate deploy`; no Vercel task.
