# Task 042 — Revalidation Otomatis Setelah Admin Ubah Konten

- **Fase:** 3. Data Access Publik
- **Bergantung pada:** 039, 040, 041
- **Spesifikasi PRD:** §12.3; §12.8; §5.3

## Tujuan

Setelah aksi admin (project/kategori create/update/delete/publish/archive/
featured), public website **revalidate** (Next.js `revalidatePath`/
`revalidateTag`); perubahan kategori tercermin filter (§6.4); konsistensi
(§12.3); feedback (§12.8); halaman Works published selalu akurat.

## Kriteria penyelesaian

- [x] Trigger revalidation di semua mutation admin relevan.
- [x] Tidak butuh restart; tidak butuh analytics.

## Verifikasi

Ubah status/project/kategori → public update tanpa reload manual penuh.

## Keputusan & temuan (task 042)

### Revalidation helper + cache tags + paths

- **`revalidatePublicCategories`.** called after every successful
  Category + SubCategory mutation.
- **`revalidateProjects`.** called after every successful Project mutation.
- `revalidatePublicCategories` = **`revalidateTag` `CATEGORY_CACHE_TAG`**
  + `revalidateProjects`.
- `revalidateProjects` = **`revalidateTag` `PUBLIC_PROJECT_CACHE_TAG`**
  + **`revalidatePath("/[lang]", "page")`** +
  **`revalidatePath("/[lang]/works", "page")`.**
- **`CATEGORY_CACHE_TAG="category-tree"`.**
- **`PUBLIC_PROJECT_CACHE_TAG="public-projects"`.**
- **Cache tags defined `revalidation`,** not duplicated; `CategoryRepo`
  re-exports `CATEGORY_CACHE_TAG`; no circular import.
- `revalidateTag(tag, { expire: 0 })`; **no deprecated one-arg**;
  immediate + no stale + no restart + no analytics + no rendered claim.
  Next16 `updateTag` not used because not necessary; `revalidateTag
  expire0` + `revalidatePath` called + tested in Server Route Handler.
- **Paths** `[lang]` id + en matching + rendered `Works` + Featured
  Works home; `Works` + filters + category + subcategory output +
  ordering queries re-run on next query + next rendered after expire0.
  `revalidatePath` `/[lang]` + `/[lang]/works` **not literal `/id`,`/en`**;
  route pattern type `page`. No root layout invalidation.

### Which query caches invalidated

- **`listCategoryTree`.** `"use cache"` + `cacheTag(CATEGORY_CACHE_TAG)`;
- **`listPublishedProjects`.** `"use cache"` +
  `cacheTag(PUBLIC_PROJECT_CACHE_TAG)`; filters + ordering + `Published`
  + `Featured` + `createdAt`, `category`, `subCategory`, `thumbnail`,
  `title`, `description` + `status` output can change. Category +
  SubCategory filter source + project query both invalidated.
- No rendered page changes in repo task042; consuming rendered `Works` +
  Featured `Home` will automatically be revalidated if they call these
  cached query helpers + paths match. **Actual permanent rendered Works
  + Home + rendered filters + rendered ordering output pending tasks
  043/044/047 + 051 + 052 + 053.**

### All triggers + mutation coverage

**Category repository `category-repository.ts`.**
- `createCategory` `revalidatePublicCategories`.
- `updateCategory` `revalidatePublicCategories` (rename + corrections).
- `deleteCategory` `revalidatePublicCategories`.
- `find*`, `list*` reads no trigger.
- Category creation + deletion `Restrict` + no auto-move + no orphan;
  rejected operations no revalidation + no rendered update.
- `Category.id` immutable + `name`. No `active`.
- **Project category changes** separately `Project.updateProject`.
- **Category `projects` + `subCategories`** can't render stale +
  `Restrict`.

**SubCategory repository `subcategory-repository.ts`.**
- `createSubCategory`.
- `updateSubCategory` rename + `categoryId` move + any valid partial.
- `deleteSubCategory`.
- `revalidatePublicCategories`.
- Parent `Category` + `SubCategory` matching + `Restrict`, no auto-move
  + no orphan + no auto revalidation if rejected + no rendered claim.
- `listSubCategories`, `find`, no trigger.
- **`Project.subCategoryId` clear/reassign + matching `categoryId`.**
- Original task says kategori; actual numbered + rendered includes
  subkategori + task041 + PRD §6.4 + my checklist covers both.

**Project repository `project-repository.ts`.**
- `createProject`.
- `updateProject`.
- `deleteProject`.
- `setProjectFeaturedAuthorized`.
- `revalidateProjects`.
- **Create** `featured=false`, `featured=true`, `Draft`, `Published`,
  `Archived`, `subCategoryId`, `categoryId`, `thumbnail`, `title`,
  `description`, `status`, `subCategoryId=null`, `subCategoryId` set;
  no `createdAt`,`updatedAt`,`id`,`featured` raw project create
  extra fields.
- **Update** every currently supported project mutation `title`,
  `categoryId`, `subCategoryId`, `thumbnail`, `description`, `status`,
  subcategory `categoryId`, no Featured `updateProject`.
- **Publish** `status=Published`.
- **Archive** `status=Archived`.
- **Unarchive/restore** `Archived→Draft` / `Archived→Published` +
  `Published→...`, `Draft→Published`, `Draft→Archived`, etc.; no
  `statusBeforeArchive`.
- **Draft** hides rendered; `Published` shows; `Archived` hides;
  rendered test.
- **Featured** `setProjectFeaturedAuthorized true/false`, `MAX_FEATURED=3`,
  `Serializable`, retry + `TransactionWriteConflict`, `FeaturedLimitError`,
  no auto-unfeature + no auto. `createProject featured`.
- `setProjectFeatured` raw exported server helper **does NOT revalidate**
  (to preserve task037 reusable + avoid duplicate + prevent calls
  outside Next). **Repository callers use `setProjectFeaturedAuthorized`
  + `createProject`; `setProjectFeatured` + raw Prisma + rendered
  external changes must call `revalidateProjects`,** because no rendered
  caller + can't intercept raw.
- **Rejected mutations** validation + FK + `Restrict` + `FeaturedLimit`
  + `ProjectNotFound` + `AdminAuthorization` + not found don't
  revalidate. Revalidate only after `await` successful DB mutation +
  Featured invariant. `createProject` Featured partial create rollback
  on `FeaturedLimit` no revalidation on failure.
- `revalidateProjects` called even `setProjectFeaturedAuthorized` no-op
  `featured` already same value + repo callers can revalidate harmlessly.
- `createProject` + `updateProject` always `revalidateProjects`, not only
  condition `Published` + `Featured` + `category`, because `Draft`/
  `Archived` changes + rendered queries + ordering + cached other
  states. Category + `SubCategory` rendered list + project filters
  revalidated.
- **No `rendered` + rendered cache separate + no revalidation for
  rendered + no revalidation `Category` rendered other paths + no analytics.**

### Admin authorization + no rendered feedback conflict

- Every repository mutation `requireAdmin(getAuthenticatedAdminUid)`
  **before** `revalidate...`; only `requireAdmin` returns. No revalidate
  for unauthorized + no secrets. **Server-side verifier + Supabase Auth
  task059** + actual admin check `Admin`.
- Revalidation called in server-only repo + not client + no client
  `revalidatePath` + no client `revalidateTag`.
- `revalidatePath`/`revalidateTag` called from inside server **repo**
  called by Server Components/Actions/Route Handlers; **verification**
  runs inside **Route Handler** test. No rendered + no admin UI
  rendered feedback. **Feedback §12.8 toast + inline + tasks074 +
  admin rendered**; revalidation only freshness, no user message + no
  automatically rendered + no rendered reload.

### Rendered + query + test verification

No schema migration + no seed change + no rendered permanent + no
test value. Final revert + `.next` rebuild + full verify + `migrate
diff`.

**Rendered test + actual repository mutation triggers**, not just
manual revalidation. Built temporary rendered `/[lang]/works` +
temporary `/api/temp-revalidate`, reverted after. Built + production
`next start -p 3001`. Used `listCategoryTree` + `listPublishedProjects`.

Rendered + repository test **no external revalidate route called
manually**; test `api(...)` repository operations + check rendered.
Checks actual assertions:

1. Initial rendered no test.
2. `createCategory`, `createSubCategory` rendered.
3. `createProject Draft` hidden; **`Published`** rendered; `title`,
   `description`, `Category`, `SubCategory`.
4. `updateProject` `title`, `description` revalidation rendered + old
   removed + printed checks + renamed.
5. **Featured + unfeature** rendered + max3 separate task037.
6. **Archived** hides; **restore Published** rendered; **Draft** hides;
   **Published** restore; **Archived** + Published + Draft +
   Archived→Published etc.
7. **Category rename** rendered + SubCategory rename.
8. **`deleteProject`** removes; **`deleteSubCategory`** +
   **`deleteCategory`** removes.
9. `create/update/delete` + `Publish/Archive` + Featured + kategori +
   subkategori + no rendered manual reload.
10. **Cleanup** + verify `test042`, `test041`, no test value + seeded
    preserved.
11. **Ordering** unchanged + query test task037 + query task040.

**My test diagnostic** first called repo in external Bun; failed
`Invariant static generation store missing`, correctly shows Next
revalidation requires server request. Re-run inside temp route handler.
No production change from that failed test. **No stale check + no test
value.**

**No permanent rendered + no test value + no secret.**
**Final verify** `npm run verify`, `bun run verify`, Prisma `validate`,
`generate`, `migrate status`, read-only `migrate diff`, `lint`,
format, typecheck, test, build + secret scan + `git diff --check`.
No `migrate reset`, `db push`, `migrate reset`, `migrate deploy`,
no production + no Vercel.
