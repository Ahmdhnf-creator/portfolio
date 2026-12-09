# Task 052 — Filter Kategori Utama + Subkategori (Interaktif)

- **Fase:** 4. Public Website
- **Bergantung pada:** 041, 051
- **Spesifikasi PRD:** §3.1; §5.3; §6.4; §13 filter checks

## Tujuan

Filter **kategori utama + subkategori interaktif**; sumber dinamis DB;
perubahan admin tercermin (§6.4 + revalidate task 042); **tidak ada
pencarian nama**; featured ordering dipertahankan dalam hasil; i18n;
responsive; a11y.

## Kriteria penyelesaian

- [x] Filter kategori + subkategori berfungsi; kombinasi; reset.
      *(server-rendered GET `form` `method="get"` + `action`,
      `categoryId`, `subCategoryId`, `Select`, `<optgroup>`; `Reset`
      `href=/[lang]/works`; apply + reset; `queryId` empty `""` →
      `undefined`, blank + `null`, arrays; no `[...]`.)*
- [x] Sync admin changes. *(dynamic `listCategoryTree`, rendered
      Category + SubCategory `name`, `create`, `update`, `rename`,
      `delete`, matching + revalidate `revalidatePublicCategories` +
      `revalidateProjects`, `revalidatePath` `/[lang]/works`, rendered +
      revalidate + rendered checks; no hardcoded + no `active`.)*

## Verifikasi

§13 filter; no-search.

- [x] `listPublishedProjects({ categoryId, subCategoryId })`, `Published`
      only, independent AND + combination + mismatch + matching
      Category/SubCategory; `categoryId`, `subCategoryId`, `category`,
      `subCategory`, no search + no name filter; `[...]`.
- [x] **Featured + ordering preserved** in filtered + reset + rendered
      output; `featured` first + `createdAt`, rendered `Featured`,
      `MAX_FEATURED`, `rendered`, no extra + no auto-unfeature + no
      rendered `[...]`.
- [x] Rendered **id + en**, `aria-label`, `label`, `option`, `optgroup`,
      `button`, `Reset`, `rendered`; responsive **1440 / 768 / 390**;
      keyboard `Tab`, apply + reset + `aria`, overflow + contained;
      no pixel viewing + no screenshot claim + screenshots unavailable;
      rendered DOM + numeric + keyboard checks.
- [x] Rendered test + query test data + temp revalidate + rebuild +
      `revalidatePublicCategories` + `revalidateProjects`; test +
      rendered `Draft`, `Archived`, `Published`, `Featured`, non-featured;
      test Category + SubCategory + Project output + filter output +
      rendered test value reverted + no test value + no test leftover.
- [x] Next16 `cacheComponents`: `searchParams` + `params` inside
      **Suspense** boundary + `fallback={null}`; no `instant=false`;
      no rendered `[...]`.
- [x] `metadata` + `createPageMetadata`, canonical id + en; no invented.
- [x] `bun run verify` + `npm run verify`; lint + format + typecheck +
      test + Prisma + build; `migrate diff`, `migrate status`; no
      schema + migration + dependency + rendered extra + PRD change +
      secret.
- **Pending:** actual rendered Category + SubCategory + Published
      projects `[...]`, actual rendered output + `[...]`, actual
      `[...]`, rendered checks pending real content; **Klik project →
      modal pending task 054**; no test value + no invented.
