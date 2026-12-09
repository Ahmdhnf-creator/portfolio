# Task 041 — Query Service Kategori Dinamis + Cache/Revalidation

- **Fase:** 3. Data Access Publik
- **Bergantung pada:** 034, 039, 010
- **Spesifikasi PRD:** §5.3; §6.4; §12.7

## Tujuan

Kategori + subkategori **dinamis dari DB**, tidak hardcoded; filter Works
mengikuti perubahan kategori (§6.4); caching + **revalidation** saat admin
ubah kategori/project (task 042).

## Kriteria penyelesaian

- [x] Query kategori aktif + subkategori; sumber tunggal.
- [x] Tidak ada daftar statis di kode.

## Verifikasi

Tambah/ubah/hapus kategori admin → filter public update.

## Keputusan & temuan (task 041)

### Dynamic query + no hardcoded + single source

- **`listCategoryTree`.** server-only + `"use cache"`, returns
  `CategoryTree` `Prisma.CategoryGetPayload<{include subCategories}>`.
  All existing `Category` + `SubCategory`, ordered `Category.name` +
  nested `SubCategory.name` + `subCategory.categoryId`; no invented
  `active` field + no `[...]` + no filter `status` because none in
  schema. **Kategori aktif = actual admin-managed rows**; no hardcoded
  kategori. **Source single** `Category` + `SubCategory`; can reuse
  `listCategories` + `listSubCategories`, but public consumers use one
  `listCategoryTree` for complete filter tree.
- Existing `listCategories`, `listSubCategories`, `listPublishedProjects`
  unchanged + no duplicate rendered. PRD seeded **Graphic Design**,
  **UI/UX Design**, **Web Development**, **App Development** + subcats
  are DB content from **task038**, not source hardcoding. No seed change.
- **Category restricted delete** + moving + `Restrict` preserved. No
  migration + no schema.

### Cache + revalidation

- `CATEGORY_CACHE_TAG="category-tree"`; `cacheTag(CATEGORY_CACHE_TAG)`
  inside cached `listCategoryTree`.
- **`revalidatePublicCategories`** server-only:
  - `revalidateTag(CATEGORY_CACHE_TAG, { expire: 0 })`; immediate
    freshness on next query + no stale served. `revalidateTag(tag,
    profile)` correctly uses Next16 **two arguments**, not deprecated
    one arg.
  - `revalidatePath("/[lang]/works", "page")`; revalidate all
    localized `Works` matching pages `/id/works`, `/en/works`.
    Route pattern + `type` correctly passed. No concrete duplicate
    `/id`,`/en`,`/id/works`,`/en/works` needed.
  - **Filter Works** + `Published`, `Draft`, `Archived`, category
    updates etc. rely cached `listCategoryTree` + `listPublishedProjects`
    invalidation + `revalidatePath`. `revalidatePublicCategories` only
    handles categories; **`revalidateProjects` + full admin triggers
    task042**; not added here.
  - Featured Works home? Category doesn't alter Featured; full home
    revalidation **task042**; no extra `/[lang]`.
- **No cache `cacheLife`** needed; `revalidateTag expire0` +
  `revalidatePath`. No rendered `"use cache"` + no client cache
  directive + no new `fetch`. No cache secrets.

### Callers + rendered + scope

- **No permanent callers rendered**; no rendered `Works`, no rendered
  Filter, no rendered pages + no rendered changes in task041;
  **rendered `Works` query integration task051; filters task052;
  revalidation calls task042; admin Category + SubCategory CRUD +
  project changes tasks 068+ + task083.**
- **Actual verification not merely source scan.** Standalone Bun
  `listCategoryTree` can't call `cacheTag` outside Next `"use cache"`;
  that finding led to real rendered test.

### Tests + rendered ephemeral verification

Real **`listCategoryTree`** + rendered verification; no test value
committed; test marker `test041`; seeded **4 +20 preserved**; no test
leftover.

**`listCategoryTree`** test first failed `cacheTag` outside Next rendered;
then verified in ephemeral rendered page. **Temporary `Works` + route
reverted** + no permanent extra route + no `__` prefix (Next16 ignores);
no rendered page left.

**Rendered test** temp `/[lang]/works`, temp `/api/temp-revalidate`
calling `revalidatePublicCategories`. Rebuilt + production `next start
-p 3001`, `/en/works`. Steps + actual assertions:
1. Initial cached rendered page no test.
2. Create `test041_rendered_*` `Category` + `SubCategory`.
3. Call revalidation; rendered `Category` + `SubCategory`.
4. Update `Category.name`; revalidation; rendered renamed + old removed.
5. Update `SubCategory.name`; revalidation; rendered renamed + old
   removed.
6. Delete `SubCategory`; revalidation; gone; `Category` remains.
7. Delete `Category`; revalidation; no `test041`.
8. Cleanup + revalidation + verify **no test041 `Category`,
   `SubCategory`** + seeded preserved.
9. **Add + change + delete + revalidation rendered verified**; not
   claim actual permanent rendered filter + no rendered verification
   in production.
**Final revert + rebuild + full verify.**

Query test `listCategoryTree` + scratch initially `cacheTag` issue;
actual rendered test passed. **Rendered tests scratch** outside repo
+ temporary source reverted.

### Final verify

**RED absence `listCategoryTree`.** `prisma validate`, `prisma
generate`, `migrate status`, `migrate diff`, `lint`, format,
typecheck, `bun test`, Next build, `npm run verify`, `bun run verify`.
**No `migrate reset`, `db push`, `migrate reset`, `migrate deploy`,
no `.env`, no secret, no test value.**
No production caller, no actual admin authorization test in task041,
no rendered permanent + no production revalidation claim; no claim
task042 complete.
