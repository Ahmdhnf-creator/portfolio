# Task 037 — Integritas Data + Index + Constraint + Aturan Delete + Guard Featured

- **Fase:** 2. Skema Database Prisma
- **Bergantung pada:** 010, 016, 034, 035
- **Spesifikasi PRD:** §12.3; §6.2; §6.4; §12.8

## Tujuan

Constraint integritas (FK, unique, not-null, check bila perlu), index
(query public filters/ordering), **FK behavior** mengikuti task 010,
**guard featured ≤3**, konsistensi perubahan project/kategori (§12.3),
aksi penting feedback (§12.8).

## Kriteria penyelesaian

- [x] Constraint + index + migration.
- [x] Featured max-3 aman di server (race-safe; jangan hanya UI).
- [x] Aturan hapus kategori mengikuti task 010 + tidak meninggalkan
      project tanpa kategori secara tidak sengaja.

## Verifikasi

Test konkurensi featured; test hapus kategori skenario task 010.

## Keputusan & temuan (task 037)

### Schema + migration

- **No invented fields/products.** Task034 + task035 remain; no
  Category `name` unique added; no `featuredOrder`; no status
  `Deleted`; no reset; no seed.
- **Current constraints + NOT NULL** verified from Prisma + generated
  migration + PostgreSQL test:
  `Category.id`, `SubCategory.id`, `Project.id`, `Admin.id`, etc.;
  `Project.title`, `categoryId`, `thumbnail`, `description`, `status`,
  `featured`, `createdAt`, `updatedAt`, `categoryId`, `subCategoryId?`
  correctly required vs optional; `subCategoryId` only optional part;
  `subCategory` only omitted, not `SET NULL`; no broken `subCategoryId`.
  DB test inserts invalid `NULL title/thumbnail/description`, rejects;
  relation + FK rejects invalid category + subcategory. `ProjectStatus`
  enum + Admin enums + Prisma generated types.
- **FK `onDelete: Restrict`, relevant `onUpdate: Restrict`,** not
  `onDelete` `Cascade`, not `SetNull`, not auto-move:
  `Category.projects` inverse + `Project.categoryId` `Restrict`;
  `Category.subCategories` inverse + `SubCategory.categoryId`
  `Restrict`; `SubCategory.projects` inverse + `Project.subCategoryId`
  `Restrict`. `Project.category` + `Project.subCategory`.
  Separate `SubCategory→Category` `ON UPDATE CASCADE` printed in
  task034 generated SQL; Category `id` immutable + not relied on;
  **requirement forbids delete `Cascade`, not necessarily update
  cascade; no auto-move is claimed for user-driven subCategory move.**
- **SubCategory belongs to Project `categoryId`,** not just exists.
  Prisma **composite FK**, rendered + tested:
  - `SubCategory` `@@unique([id, categoryId])` +
    `@@id([id])`/`PRIMARY KEY id` + existing `@@index([categoryId])`;
    unique `SubCategory_id_categoryId_key`.
  - `Project.subCategory` `fields: [subCategoryId, categoryId]`;
    `references: [id, categoryId]`; DB FK
    `Project_subCategoryId_categoryId_fkey`;
    `Project` `subCategoryId + categoryId` when `subCategoryId` set
    must match `SubCategory.id + categoryId`.
  - Separate `Project.categoryId → Category.id` `Restrict`.
  - Previous simple `Project_subCategoryId_fkey` replaced with
    composite in migration; old `Project_subCategoryId_fkey` itself
    was created in task035 + removed only because strengthened, not
    pre-existing user FK. No `migrate reset`.
- **Migration** `prisma/migrations/20261208222912_data_integrity/
  migration.sql`, created + applied. Contents additive + replace FK:
  `CREATE UNIQUE INDEX SubCategory_id_categoryId_key`;
  `CREATE INDEX Project_status_categoryId_idx`;
  `CREATE INDEX Project_status_subCategoryId_idx`;
  `DROP CONSTRAINT Project_subCategoryId_fkey`;
  `ADD FOREIGN KEY (subCategoryId,categoryId) ... ON DELETE RESTRICT
  ON UPDATE RESTRICT`.
- **`migrate dev`.** First `migrate dev --name data_integrity`
  attempted after read-only safe checks. Prisma **non-interactive**
  could not confirm warning that `[id,categoryId]` uniqueness would
  fail if duplicates; **not created/applied**. We verified no app data,
  no test, no pending, `SubCategory` empty, no duplicates. No reset
  consent needed + none. Created migration from **read-only
  `migrate diff --from-config-datasource --to-schema ... --script`.**
  Applied via **`migrate dev` NOT applied it due noninteractive;
  migration created externally + `migrate deploy` applied**, honestly.
  Rerun `migrate dev` `--name verify_data_integrity` → `Already in
  sync, no schema change or pending migration`. `migrate status` →
  all migration(s) applied/up to date. `migrate diff` → `-- This is an
  empty migration.` `prisma validate`, `format`, `generate`.
- **Indexes (public filters + ordering + FK + query):**
  existing `[categoryId]`, `[subCategoryId]`, `[status, featured,
  createdAt]` + added **`[status, categoryId]`, `[status,
  subCategoryId]`.** `[status,featured,createdAt]` supports featured
  dulu + newest + only Published when status supplied. `[categoryId]`
  + `[subCategoryId]` + added status-combos + composite FK uniqueness.
  `Category` id + `SubCategory` id + `Project` id PK.
  **Ordering query** `orderBy [{featured:'desc'},{createdAt:'desc'}]`;
  featured dulu, non-featured terbaru; query `where status=Published`
  (public `Published` only check task040 + rendered); filter
  `categoryId`, `subCategoryId`, combinations + reset are task052;
  no `name` search.
- **FK `Restrict` + delete scenario task010.** Verified real Prisma
  test + rollback/cleanup:
  - `Category` delete rejected when `SubCategory` exists.
  - `Category` delete rejected when Project uses it.
  - `Category` delete rejected when subcategories/projects still use
    it; no accidental orphan. `Category` delete allowed when empty
    (`subCategories`, `projects` empty); `SubCategory` delete allowed
    when empty; `Project` permanent delete; `SubCategory` delete
    rejected when Project uses it.
  - Rejected `Category` + `SubCategory` delete not auto-move/auto-
    delete projects + not `SET NULL`. Project cannot remain without
    category; optional subcategory can only be `subCategoryId=null`
    explicitly or remain valid + matching.
  - Category rename + relation query works.
  - **Project move:** reject `categoryId` change when `subCategoryId`
    no longer matches; reject `subCategoryId` switch to subcategory
    from other category; reject nonexistent subcategory/category;
    reject `subCategoryId` mismatch on create + update.
  - **SubCategory move:** reject `categoryId` change on in-use
    subcategory when it would break projects; unused `SubCategory`
    can move to another `Category`.
  - **Project `subCategoryId=null` + `categoryId` change** allowed
    when no subcategory; explicitly clear + move + reattach tested;
    no auto-clear + no auto-move.
  - **Moving in-use subCategory + project category together** not
    claimed as atomic convenience; database `ON UPDATE RESTRICT`
    requires explicitly clearing/solving project references + moving
    in correct transaction; no auto `Cascade`. App-level reassignment
    helper task039+ must preserve invariant; no auto-move.
  - `Category`/`SubCategory` names needn't change for FK; rename
    doesn't rely on name match. `subCategoryId` matching `categoryId`,
    not name matching.
- **Featured server guard `src/lib/project-featured.ts`.**
  `MAX_FEATURED=3`; `setProjectFeatured(projectId,featured):Promise
  <void>`; `server-only`.
  - `Prisma.$transaction` **`Serializable`.** `findUnique`, `count
    featured=true`, `update`, checks + writes in one transaction;
    no UI-only check. Count + update atomic. All current + future
    callers must use helper; **no caller in repo yet; repository
    task039 + admin task080 still must route Featured changes through
    it; `migrate` does not retrofit callers; no Prisma `$extends`.**
  - Only `featured=true` + currently `featured=false` checks max;
    `featured=true` already `featured=true` returns; `featured=false`
    currently false returns; `featured=false` currently true updates;
    unfeaturing doesn't require slot.
  - `featuredCount >= 3` rejects with `FeaturedLimitError`; `message`
    says release one; `maxFeatured=3`; no silently unfeaturing other
    project; no auto-move; `featured` not changed when rejected.
  - `ProjectNotFoundError`; `TypeError` invalid `projectId` + boolean.
  - **Race-safe retry** one retry on serialization conflicts.
    `isSerializationFailure` accepts **Prisma `P2034`, PostgreSQL
    `40001`, Prisma Pg `DriverAdapterError` /
    `TransactionWriteConflict`, `originalCode=40001`, serialization
    message, nested `cause`.** On retry re-runs `findUnique`, `count`,
    `update` from latest committed data; **which contender wins may
    differ, invariant may not.** Second serialization conflict rethrows.
    **Initial test assumed `P2034`; real test revealed Prisma Pg
    `DriverAdapterError.cause.kind='TransactionWriteConflict'`; code
    corrected + full test rerun.**
  - **Concurrency test, real DB + cleanup:** `Category` + two already
    `featured`, two unfeatured; two `Promise.allSettled`
    `setProjectFeatured(...,true)`. Exactly **1 fulfilled + 1
    `FeaturedLimitError`**, no serialization/other rejection;
    `featuredCount=3`, no `featuredCount=4`. Idempotence +
    `featured=false` + slots + missing + validation.
- **No DB-level `featured` trigger added.** Requirement says *server
  race-safe*; actual verification uses real server transaction. But
  raw `prisma.project.update({featured:true})`, `create`, admin code
  can bypass invariant unless routed; no callers + no DB trigger. If
  defense-in-depth required, separate migration + concurrency test
  against raw Prisma.
- **Feedback task012 + reliability:** guard throws explicit
  `FeaturedLimitError` + `ProjectNotFoundError`; **no rendered admin
  toast/dialog in task037**; no silently `false`; no silently
  unfeaturing others; admin success/failure feedback task074 + admin
  rendering + wiring task080.
- **Verification** ephemeral test scratch outside repo; permanent
  test not added because no isolated test DB / verify currently uses
  project DB. But we did `npm run verify` + `bun run verify`. Before
  migration read-only checks `public` app tables + `_prisma_migrations`
  + no test + no pending + no violation; `auth`,`storage` counts
  intact; no production confirmation claimed. `Category`,
  `SubCategory`, `Project` test created + removed in transactions /
  test runs + `finally`; `deleteMany` test marker; verify no
  `test034`, `test035`, `test036`, `test037` leftovers; no test
  value committed; no secret.
- **Scope** no task038 seed; no repository service rendered; no admin
  CRUD; no rendered revalidation; no extra search; no Featured
  rendered checks; no ordering applied rendered; no rendered
  category/subcategory admin; no `migrate reset`, no `db push`, no
  `--force-reset`, no `--accept-data-loss`, no production
  `migrate deploy`, no Vercel, no `seed`. No `migrate reset` consent
  requested because checks showed no data + `migrate reset` not
  needed.
