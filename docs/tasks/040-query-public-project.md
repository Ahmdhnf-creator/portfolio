# Task 040 — Query Service Project Published + Filter + Ordering + Featured

- **Fase:** 3. Data Access Publik
- **Bergantung pada:** 035, 037, 039
- **Spesifikasi PRD:** §3.1; §5.3; §13 ordering; §15.5

## Tujuan

Query **hanya project Published** untuk public; filter kategori utama +
subkategori; **featured dulu**, non-featured **terbaru**; **maks 3 featured**;
Draft/Archived tidak tampil; satu gambar utama; tidak ada pencarian nama
(§5.3/§13); tidak ada analytics.

## Kriteria penyelesaian

- [x] Fungsi query published + filter + ordering + featured-limit.
- [x] Strict: hanya Published public.

## Verifikasi

Test data campur status → hanya Published; ordering benar.

## Keputusan & temuan (task 040)

- **`listPublishedProjects`** server-only in
  `src/lib/repositories/project-repository.ts`; reuse `prisma` singleton,
  existing `PublishedProject` schema + `Category` + `SubCategory` +
  `setProjectFeatured` + `MAX_FEATURED`. No new query service directory,
  no duplicate repository + no schema/migration + no dependency.
- **Return type `PublishedProject`.** `Prisma.ProjectGetPayload<{ include
  { category: true; subCategory: true } }>`. Returns scalar `Project`
  fields + `Category` + optional `SubCategory`, **one `thumbnail`,**
  same `thumbnail` kartu + modal + no extra image. No name/search
  field.
- **Filter `PublishedProjectFilters`.** Optional `categoryId`,
  `subCategoryId`; `undefined` = no filter + reset; `""`, blank,
  wrong type, `null`, `0`, `""`, omitted `null` invalid for these
  IDs; optional `categoryId`, `subCategoryId`. **No `name` search**,
  no `title`, no `name`, no `search`, no `q`, no `subCategory`, no
  rendered search field.
- **Filters + combination.** `AND` `categoryId`, `subCategoryId`,
  `status=Published`. `category-only`, `subcategory-only`, combination;
  combination `categoryId + subCategoryId` matching returns matching
  only; mismatched `categoryId + subCategoryId` returns no matching,
  doesn't broaden. **Reset** `listPublishedProjects()` / `{}`.
- **SubCategory matching.** `subCategoryId` can filter alone or with
  matching `categoryId`; with `categoryId`, DB matching ensures sub
  belongs category for projects; query `subCategoryId` + `categoryId`
  mismatched returns empty. No automatic `categoryId` injection when
  `subCategoryId` only + no name match.
- **Strict only Published.** `where.status = "Published"` **hardcoded**;
  no caller `status` override + no extra `OR`. `Draft` + `Archived`
  excluded; no `Deleted`. `Draft`, `Published`, `Archived`.
  **No caller** can sneak `status` property in JS; function only reads
  `categoryId` + `subCategoryId`; type rejects `status`.
- **Ordering.** `orderBy [{ featured: "desc" }, { createdAt: "desc" }]`.
  **Featured dulu**; **non-featured terbaru**; non-featured
  `createdAt DESC`; featured `createdAt DESC` + newest first; no other
  sort + no rendered sorting. Ordering preserved within filters + reset.
- **Featured max 3.** `MAX_FEATURED=3`.
  1. Database + `setProjectFeatured` invariant + `Serializable` + retry
     `TransactionWriteConflict` + `P2034` + `40001`, rejects 4th with
     `FeaturedLimitError`, no raw auto-unfeature.
  2. Query output `featured` filter `featuredCount <= 3`. Because
     query `orderBy`, first three `featured` in query order shown; rest
     `featured` output omitted; **non-featured output retained**;
     nothing in DB changed. `featured` total not `take(3)`.
  3. Test `setProjectFeatured` 4th rejects + query output `featured`
     max3 + query output cap raw DB overfull test.
  - **Query output cap + invariant honestly separated:** cap alone isn't
    DB trigger + can't make raw Prisma creation reject; actual invariant
    requires `setProjectFeatured`; no callers currently + no DB trigger;
    repo writes can't set Featured except `setProjectFeaturedAuthorized`
    + `createProject` + `setProjectFeatured`, but raw Prisma server can
    bypass + output cap only for rendering. Task037 documents.
- **What query `featured-limit` doesn't do.** No `take(3)` on full
  result; no global `take`; no `findMany` featured take + merge extra
  implementation because invariant + ordering enough; query output cap
  is tiny; no DB auto-unfeature + no admin silently clearing other
  `featured` + no `featuredOrder`. No query analytics.
- **Rendered** no changes task051 + task053; no rendered `ordering` +
  filter applied in this query task only; no rendered `Featured`
  rendered; no revalidate. No rendered `project` modal; no page `Works`
  query rendered. No hardcoded rendered categories.
- **Category + SubCategory source** `listCategories` + `listSubCategories`
  + DB seeded; no rendered.
- **No unauthenticated admin exposure**; query returns only public
  Published; no secret.

### Tests (real DB + campur status + cleanup + no test value)

Baseline **Category=4, SubCategory=20, Project=0** (rendered + test seeded
preserved). Test marker `test040`.

1. **Mixed status** `featured_old`, `featured_mid`, `featured_new`,
   `nonfeatured_newest`, `Draft`, `Archived`, `Published` other
   category/subcategory.
2. Filter `Graphic Design + Logo`. Query result `myOrdered`.
3. Expected `featured_new`, `featured_mid`, `featured_old`,
   `nonfeatured_newest`.
4. `Featured` createdAt + nonfeatured createdAt + featured ordering;
   Featured max3; no `Draft`,`Archived`; no test040 in output after
   filter + final leftover check.
5. Return `title`,`thumbnail`,`description`,`category`,`subCategory`,
   `categoryId`,`subCategoryId`,`createdAt`,`featured`,`status`, etc.;
   `category.name`, `subCategory.name`, `category.id`, `subCategory.id`;
   one `thumbnail`; no extra `image`/`images`.
6. `categoryId`, `subCategoryId`, combinations + reset + mismatch +
   no accidental broadening.
7. **Invalid** `categoryId=""`, blank, `null`, number, `subCategoryId`
   `""`, blank, `null`, number; no `name` search applied + no search.
8. `setProjectFeatured` `FeaturedLimitError` 4th + query test.
9. **Raw DB overfull** 5 `featured + 1 non`, query `featureCount=3`,
   result `[featured_newest4,3,2]` + nonfeatured `non`, omitted older,
   no DB changes in query test; query result ordering.
10. Cleanup `deleteMany` test marker + verify no test040 + seeded
    preserved + no test value committed + no test value in repo.

### Verification

**TDD RED absence `listPublishedProjects`,** implement, ephemeral test +
raw overfull test + final full test. **Lint, Prettier, typecheck, test,
Prisma validate + generate, Next build** `npm run verify`, `bun run
verify`. `migrate status`, read-only `migrate diff` **empty**; schema
migration already `[status,featured,createdAt]`, `[status,categoryId]`,
`[status,subCategoryId]`, `[categoryId]`, `[subCategoryId]`. No migration
added. `migrate reset`, `db push`, `migrate deploy`, no production,
no Vercel.

**Final pending** rendered Works + filter + revalidate + rendered Featured
+ `max3` ordering + UI rendered tests tasks **041,042,051,052,053** +
rendered query admin + server rendered tasks **048?** no. Admin Featured
**080** + repository callers **041** + query consuming rendered.
Public only + no rendered + no revalidation.
