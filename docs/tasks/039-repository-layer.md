# Task 039 — Prisma Client Server-Only + Repository Layer

- **Fase:** 2. Skema Database Prisma
- **Bergantung pada:** 023, 016
- **Spesifikasi PRD:** §10.2.4; §10.3.3; §12.2

## Tujuan

Lapisan **repository/service** di server menggunakan Prisma Client
(server-only, tidak pernah di client; §10.2.4/§12.2); singleton (§10.3.3);
kontrak konsumsi oleh Server Components/Actions/Route Handlers (task 016);
**server-side authorization** dipanggil di lapisan ini untuk aksi admin
(§12.2, §7.5).

## Kriteria penyelesaian

- [x] Repository per domain; tidak ada Prisma di client bundle.
- [x] Authorization check server-side (bukan hanya UI).

## Verifikasi

Build tidak bocorkan client; endpoint admin butuh auth server-side.

## Keputusan & temuan (task 039)

### Scope repo checked

Actual task + README + task016 + technical-planning + current
`src/lib`, generated Prisma + existing `setProjectFeatured`. My earlier
checkpoint shorthand “Category + SubCategory + Project + server
validation” expanded only within actual task039; no new product
features/fields. Because task itself says repository per domain + no
specific operation list beyond contracts, implemented **minimal CRUD +
validation + auth** for Category, SubCategory, Project; no rendered
caller + no endpoint invented.

### Server-only + singleton + no client leakage

- Existing `src/lib/db.ts`: `import "server-only"`, `PrismaClient`,
  `PrismaPg`, pooled `DATABASE_URL`, global singleton + no repeated
  client dev + no client import + no secret to client. Preserved.
- **New repository modules** `src/lib/repositories/category-repository.
  ts`, `subcategory-repository.ts`, `project-repository.ts`, each
  `import "server-only"`; `src/lib/admin-authorization.ts`,
  `repository-validation.ts`, `project-featured.ts`, `db.ts`. No
  `"use client"` imports Prisma; no `DATABASE_URL`, `DIRECT_URL`,
  Supabase secret, session token, admin id passed from client.
- Contracts for **Server Components / Server Actions / Route Handlers**;
  repo returns plain Prisma records; `server-only` package build check;
  `npm run verify` + `bun run verify`; repo scan no client `@prisma`
  imports + no `@/lib/db` in `src/components`. No secrets in diff/env.
- **Rendered scaffold unaffected**; no repository caller rendered;
  no Route Handler + no Server Action added + no admin endpoint created.
  **No revalidation** task042 + no `migrate`, no schema change, no
  rendered auth.
- **No reset** `migrate reset`/`db push --force-reset`, no `migrate
  deploy`, no test reset; no test value + no test leftovers;
  **Category + SubCategory seeded preserved** + `Project=0` + `Admin`
  test removed + test data removed; no rendered content.

### Admin authorization server-side

- `requireAdmin(getAuthenticatedAdminUid)`. `GetAuthenticatedAdminUid`
  returns `string|null`, resolved on server. `null`, blank, non-string,
  unknown `authUid` reject `AdminAuthorizationError`. `authUid`
  **not** `isAdmin` boolean, not `role`, not client header, not session
  content passed untrusted. `requireAdmin` then checks **app `Admin`
  profile `authUid`** via Prisma `findUnique`, not Supabase internal
  tables. **Single admin** app scope; no multi-user.
- `Admin` profile check after `getAuthenticatedAdminUid`; no checking
  UI. Repository **all mutation functions** call `requireAdmin`
  **before** reads/writes + validation? We `await requireAdmin` first.
  Public list/find repository functions remain unauthenticated
  **public reads** per task; admin CRUD mutations require Admin.
- **No `@supabase/supabase-js`, `@supabase/ssr`, session provider,
  cookie handling, OTP, Supabase Auth**; no invented API. **Production
  verifier task059** must implement `getAuthenticatedAdminUid`: verify
  Supabase session server-side + return `authUid` only if valid;
  session revocation + admin account checks + `Device` + rate limiting
  later tasks 059–073. `requireAdmin` verifies Admin profile but **not
  actual Supabase session itself** in this task. Test injects server
  verifier with test `authUid`, `null`, wrong `authUid`; test `Admin`
  created + removed; **repository-level verified, no live endpoint**;
  **verification claim must not say actual Supabase auth verified**.
- **No secret leakage** errors don't echo token/session; test uses
  `@example.invalid`, no secret printed.

### Server validation

`repository-validation.ts`. Category + SubCategory + Project trust
boundary checks, not UI only:
- `requiredTrimmed`, `requireBoolean`; `optionalTrimmed`.
- **Category** `id`, `name` non-empty after trim; server.
- **SubCategory** `id`, `name`, `categoryId`; `categoryId` parent
  `Category` exists; name/category fields preserved; `Category`
  existence + no `name` invented uniqueness; move `categoryId`.
- **Project** `id`, `title`, `categoryId`, `thumbnail`, `description`;
  trim + non-empty; `subCategoryId` optional; `subCategoryId=null`
  explicitly clears; omitted leaves unchanged; `subCategoryId=""`
  invalid not clear; `subCategoryId` if set + trimmed + must exist +
  `subCategory.categoryId === project.categoryId`; `Category` exists.
- **`ProjectStatus`** runtime check `Draft`, `Published`, `Archived`;
  no `Deleted`; no rendered `Archived` restore checks in this task.
- **`featured`** boolean + `setProjectFeatured` separate; `createProject`
  `featured=true` + `featured=false` + omitted; no raw Featured in
  `ProjectUpdate`; no raw Featured creation.
- No invented validation (`name` `@unique`, max name length, slug,
  thumbnail URL checks, `subCategoryId` naming, status `restore`,
  project category extras); schema `@unique`, NOT NULL, FK + DB
  checks + Featured helper + Restrict already back server validation.
- **No `subCategoryId` relation name conflict**; DB composite FK +
  matching `categoryId`. `checkProjectReferences`, which produces
  friendly `RepositoryValidationError` + `RepositoryNotFoundError`,
  DB still enforces + no auto `Cascade`/`SetNull`.
- **`RepositoryNotFoundError`,** `RepositoryValidationError`,
  `AdminAuthorizationError`, `ProjectNotFoundError`, `FeaturedLimitError`.

### Category repository `category-repository.ts`

- `CategoryRecord`, `AdminMutationOptions`.
- `listCategories`, `findCategory`, `findCategoryOrThrow`,
  `createCategory`, `updateCategory`, `deleteCategory`.
- `createCategory name`, `updateCategory id/name`, `deleteCategory id`;
  **Admin**.
- `listCategories orderBy name`, no hardcoded categories.
- `deleteCategory` `Restrict`: rejects if `SubCategory` + `Project`
  still reference; allowed empty; no auto-delete/move/orphan. `Restrict`
  `onUpdate/onDelete`. No `Cascade`, no `SetNull`.
- No `subCategories` include in `listCategories`, no extra filters/
  search; no rendered.
- `updateCategory` name rename doesn't rely name matching `subCategory`/
  project; ids remain.
- `createdAt/updatedAt` not in schema + not added.

### SubCategory repository `subcategory-repository.ts`

- `SubCategoryRecord`, `SubCategoryUpdate`.
- `listSubCategories`, `findSubCategory`, `findSubCategoryOrThrow`,
  `createSubCategory`, `updateSubCategory`, `deleteSubCategory`.
- `createSubCategory name categoryId`; `updateSubCategory id {name?
  categoryId?}`; `deleteSubCategory id`.
- `listSubCategories`, `listSubCategories categoryId`, order name.
- `updateSubCategory` rename + `categoryId` reassignment; `requireCategory`
  if parent exists. `current`, `next`, `name`, `categoryId`.
- **Moving subcategory:** unused can move. In-use `ON UPDATE RESTRICT`
  rejects breaking `Project` `categoryId+subCategoryId`; no auto-move/
  `Cascade`; explicitly clear/reassign + move in safe order; my test
  `delete/restricted`, `unused`, `clear` + task037 tested `unused` +
  rejection + explicit clear. **Not claim atomic in-use move helper.**
- `deleteSubCategory` `Restrict` when Project uses it; empty only; no
  orphan + no `SET NULL`.
- **Project consuming `subCategoryId`** can `null`, valid matching.

### Project repository `project-repository.ts`

- `ProjectRecord`, `ProjectCreate`, `ProjectUpdate`.
- `listProjects`, `findProject`, `findProjectOrThrow`, `createProject`,
  `updateProject`, `deleteProject`, `setProjectFeaturedAuthorized`.
- `ProjectCreate` `title`,`categoryId`,`subCategoryId?`,`thumbnail`,
  `description`,`status?`,`featured?`. `ProjectUpdate` partial `title`,
  `categoryId`, `subCategoryId`, `thumbnail`, `description`, `status`;
  **no** `id`, `createdAt`, `updatedAt`, `featured`.
- `subCategoryId` `undefined`, `null`, `string`, validation;
- `status` `Draft`; `featured` `Draft` no.
- `createProject` `status=Draft`, `subCategoryId=null`, `featured=false`
  defaults; `featured=true` creates unfeatured then `setProjectFeatured`,
  if Featured check rejects compensate `delete` + rethrow; no raw
  `featured`.
- `createProject` `checkProjectReferences`, `prisma.project.create`,
  **return saved**; `updateProject` reads current, merges defined
  fields, checks refs + `subCategoryId`, preserves `featured`,
  `createdAt`,`updatedAt`, `id`, `subCategoryId`, `categoryId`, etc.
  **Partial updates + `null`.**
- `updateProject` `categoryId` + `subCategoryId` matching enforced + DB;
  `subCategoryId=null` + `categoryId` move tested; in-use conflict
  rejected + no auto; `title`,`thumbnail`,`description`,`status`.
- **No automatic category/subcategory move**; no `restore` shortcut;
  no `setNull`. **No `statusBeforeArchive`.**
- `deleteProject` permanent + `Restrict` restrictions; no rendered.
- `listProjects orderBy featured + createdAt`; no `featuredOrder`, no
  search, no extra filters.
- `ProjectRepository` doesn't render + no rendered `ordering`.
- **Featured** only `setProjectFeaturedAuthorized`, which `requireAdmin` +
  `setProjectFeatured`, `requireBoolean`, id; `setProjectFeatured`
  itself trimmed id + `Serializable` + count + `MAX_FEATURED=3` + retry
  + `TransactionWriteConflict`. `createProject` routes `featured`.
  **Featured cannot be set through `updateProject`.** Requirement
  task039 says Featured in task037 + repo checks; no bypass added.
  **However raw exported `setProjectFeatured` can still be called by
  server code; no callers + repository doesn't make raw Prisma
  impossible; server authorization requirement for repo admin callers,
  no public client; no DB-level Featured trigger; admin tasks must use
  `setProjectFeaturedAuthorized`.**
- `setProjectFeatured` trimmed `projectId`.

### Verification

**RED before repo.** **Ephemeral real DB test** `C:\tmp\test-repository-039.mjs`,
cleanup `finally`, no test value committed; test `marker`; seeded
preserved. Test **all**:
- `requireAdmin` no verifier/no session/wrong UID + absent Admin +
  accepted verified test Admin.
- unauthorized create/update/delete + `Featured`.
- Category CRUD + list/find + rename + `delete restricted`.
- SubCategory CRUD + list/find/filter + rename + parent + move +
  unused + `delete restricted` + empty.
- Project CRUD + list/find + `title/categoryId/subCategoryId/
  thumbnail/description/status`, `Published`, `Archived`, `Draft`,
  `featured`, timestamps + persistence + relation + ordering query
  task037 + `Published` + no `Deleted`.
- **Validation** `required`, `invalid type`, `invalid status`, `mismatch`,
  `category/subcategory missing`, `subCategoryId=""`, `subCategoryId
  null`, `subCategoryId` omitted + `categoryId` move + `categoryId
  required`.
- **Project rejects `subCategoryId` other category** + `subCategoryId`
  missing + invalid.
- **Featured** `setProjectFeaturedAuthorized` true/false + invalid type +
  unauthorized + `updateProject` can't bypass + `FeaturedLimitError`
  + `MAX3` task037 + `TransactionWriteConflict`.
- **Delete** permanent + restricted + no auto + no accidental orphan;
- no test leftovers + test data cleanup + seeded preserved;
- no test039/project `[...]` in repo + no test039 DB.
- **No `migrate`, no rendered**.
- `prisma validate`, `prisma generate`, `prisma db seed`, `prisma
  migrate status`, `prisma migrate diff`, `npm run verify`, `bun run
  verify`.

### Final full verification + honest limits

- Lint, Prettier, `typecheck`, unit test (repo `1` + scratch
  repository test), Prisma validate + generate, Next build.
- Build `server-only` would fail if Prisma/credentials pulled into
  client component. **No Prisma di client bundle** verified + scanned.
- **No actual admin endpoint exists** to hit; `requireAdmin`
  repository-level test isn't claiming endpoint auth test; **no actual
  Supabase verification**; no production session. Full server
  authentication `getAuthenticatedAdminUid`, endpoint/Server Action
  tests + session revocation + single-admin session sync later tasks
  059–073; repository remains safe if verifier correctly only returns
  authenticated `authUid`.
- No app `Featured` + `rendered` + revalidation verification; no
  rendered public page query test `rendered` filter checks tasks 041/
  051/052 + revalidate 042; Featured rendered `max3` tasks 053 + admin
  080.
- No actual admin CRUD service action wiring + rendered dashboard.
- No schema migration + no DB trigger + no `@unique`.
- No Featured raw Prisma hardening; no full repository type abstractions
  beyond actual minimal API; no hooks for other domains Admin + Device.
- No `migrate reset`, no `db push --force-reset`, no `migrate reset`,
  no `migrate deploy`, no Vercel, no production `prisma db seed`,
  no secret, no `.env`.
