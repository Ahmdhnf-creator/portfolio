# Task 053 — Featured Ordering + Maks 3 + Non-Featured Terbaru

- **Fase:** 4. Public Website
- **Bergantung pada:** 040, 080
- **Spesifikasi PRD:** §5.1.4; §5.3 ordering; §6.2 max3; §13

## Tujuan

**Featured tampil duluan**, **maks 3 Featured**, **non-featured urut
terbaru**; hold di Works + Featured Works Home; konsisten setelah filter;
guard admin task 080; tidak menambah sorting lain.

## Kriteria penyelesaian

- [x] Ordering diterapkan di query (task 040) + UI. *(single
      `listPublishedProjects`, `orderBy` **`featured` DESC** +
      **`createdAt` DESC**; **Featured first**; **non-featured `createdAt`
      newest**; no extra sorting. Home Featured Works renders
      `.filter(featured).slice(0, MAX_FEATURED)`, `MAX_FEATURED=3`;
      Works renders query output; shared `ProjectCard`, rendered `Featured`;
      ordering + rendered `Featured`, Featured + `rendered`.)*
- [x] Consistent after filters. *(`categoryId`, `subCategoryId`, `Published`
      + filter + reset + combination + mismatch; Featured + non-featured +
      `createdAt`, Featured + `ordering` + `rendered` + `rendered`
      output preserved; no query `take` cutting non-featured + no Featured
      auto-unfeature.)*
- [x] Max3 invariant. *(`MAX_FEATURED=3`, `FeaturedLimitError`, server
      race-safe `setProjectFeatured`, `setProjectFeaturedAuthorized`;
      `Serializable`, atomic count + update, idempotent `featured` same
      value, no auto-unfeature, no UI-only check; `setProjectFeatured` only
      Featured write helper; revalidation after success.)*
- [x] Featured `Draft`, `Archived`, `Published` query test. *(only
      `Published` rendered + listed; `Draft` + `Archived` hidden; no
      rendered test value; Featured `rendered`.)*

## Verifikasi

§13 ordering + max3.

- [x] Query + rendered + rendered test `Featured`, `rendered`, `ordering`,
      `createdAt`, Featured first + non-featured newest, max3, no extra.
- [x] Rendered **Home Featured Works** + **Works** id + en + no search +
      filters + responsive + keyboard checks; `rendered` no pixel viewing +
      no screenshot claim; responsive **1440 / 768 / 390**; no test value +
      no invented + no test leftover.
- [x] **Rendered test data** test + query test data + temp revalidate +
      cleanup + revert + rebuild + verify; test Category + SubCategory +
      Project removed; no test value.
- [x] **Server test:** `setProjectFeatured` `max3`, `reject4`, `release`,
      `restore`, **concurrency**, `FeaturedLimitError`, `no auto-unfeature`;
      one accepted + one rejected under concurrency; `featured=true` count
      never exceeds `MAX_FEATURED`; `featured=false`, release slot, retry
      accepted; idempotent + no test value + no test leftover. Test data
      cleanup.
- [x] Existing `P2034`, `40001`, `TransactionWriteConflict`, retry once,
      `cause`, `DriverAdapterError`, `originalCode`, `originalMessage`
      classification; `FeaturedLimitError`, `RepositoryValidationError`,
      `AdminAuthorizationError`; no raw Prisma guard claim; no new DB
      trigger + no schema + migration. **No raw Prisma guard claim**; raw
      Prisma + direct DB can bypass app invariant; no production DB
      trigger; **no auto-unfeature**.
- [x] `revalidateProjects`, `revalidatePublicCategories`, rendered +
      revalidate `featured`, `featured=true`, `featured=false`, create,
      update, `restore`, `Published`, `Archived`, `Draft`, `status`,
      `categoryId`, `subCategoryId`, `title`, `thumbnail`, `description`,
      `createdAt`, `ordering`.
- [x] `bun run verify` + `npm run verify`; lint + format + typecheck +
      test + Prisma + build; `migrate diff`, `migrate status`; no
      schema + migration + dependency + rendered extra + PRD change +
      secret.
- **Pending:** **Admin Featured Toggle + release slot + feedback + rendered
      admin + actual Published projects + actual `[...]`, rendered `[...]`;
      guard admin task 080; no rendered admin in task 053; actual rendered
      + revalidation checks pending real content. No test value + no
      invented.
- **Published relevant:** rendered + query list only `Published`; admin
      Featured on `Draft`, `Archived`, `Published`, `restore` pending
      task 080 scope; no rendered `[...]`.
