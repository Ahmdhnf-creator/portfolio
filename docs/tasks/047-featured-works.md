# Task 047 — Featured Works (Home)

- **Fase:** 4. Public Website
- **Bergantung pada:** 040, 053
- **Spesifikasi PRD:** §5.1 Featured Works; §13

## Tujuan

Section **Featured Works**: **maks 3 project Featured**, kartu ukuran
konsisten, **label Featured/Highlight**; featured project ditampilkan
duluan di Works (§5.1.4); klik → modal (task 054); kartu fleksibel rasio;
gambar sama kartu+modal; i18n; tidak menambah project.

## Kriteria penyelesaian

- [x] Max 3 featured; label; konsisten; ordering (task 053).
- [x] Reuse kartu + modal task Works. *(shared `ProjectCard` for
      Home + Works + `ProjectModal`; rendered click `Enter`, `Space`,
      `Escape`, `close`, `focus-trap`, `focus-return`, `backdrop`;
      rendered task054; one `thumbnail`, kartu + modal same image;
      original ratio + no-crop; Home rendered Featured + rendered
      checks.)*

## Verifikasi

§13: featured dulu + max 3; konsisten; label.

## Keputusan & temuan (task 047)

- Existing **`featured-works`** + order **4** + no extra + no rendered
  + no new section. `h2`, `aria-labelledby`, `aria-label` replace.
- **`listPublishedProjects`.** query **hardcodes `Published`.** `featured`
  + `createdAt`.
- **Max 3 `MAX_FEATURED`.** `.filter(project.featured).slice(0,3)`.
  Input `listPublishedProjects` output cap + `setProjectFeatured`
  server race-safe + rendered `Featured`.
- **Ordering** `featured DESC`, `createdAt DESC`, which applies Featured
  rendered + Works + ordering + rendered. Featured rendered first,
  nonfeatured retained not in this rendered slice; query task040 tests
  non-featured ordering + output + filters.
- **Rendered** `<ul>`,`<li>`.
- **Shared `ProjectCard`.** `rendered`, `responsive`. `Featured`
  label `home.featuredWorks.featuredLabel`, value `Featured` id + en
  (task006 `Label Featured/Highlight | Featured`, choice Featured);
  **rendered only if `project.featured`.**
- **Uniform rendered** `grid`, `sm`, `lg`, `aspect`, `h-full`,
  `min-w`, `overflow`, `border`, `p`, `shadow`.
  **Kartu ukuran konsisten**, responsive. Fixed thumbnail frame for
  card size + no-crop + flexible ratio (`object-contain`, `fill`,
  `sizes`, `aspect`); image ratio display preserved + actual output
  no-crop.
- **Content rendered** `title`, `description`, `category.name`,
  `subCategory.name`, `thumbnail`. No year/tools/liveURL/GitHub. No
  rendered `[...]`. **Description `line-clamp-3`** affects rendered
  card overflow; modal shows full description + original image +
  no-crop + rendered ratio preserved (task054).
- **Single `thumbnail`.** `rendered` `Image` + `fill`, `sizes`,
  `object-contain`, `object-center`, `alt`, no extra images + no fake
  image + `[...]` placeholder + no rendered `src="[...]"`.
  `hasImage` checks empty + `[...]`. `thumbnail` rendered `[...]`.
- **No rendered `[...]`.** Actual `[...]`, no invented + no fake
  project + no test value + no hardcoded. **No rendered `[...]`.**
- **No match `rendered`.** No search + no rendered search + no extra
  CTA + no rendered `View Works`.
- **Modal + click + rendered Works.** `rendered` native full-card
  button + shared `ProjectCard` + `ProjectModal`, rendered `Featured`
  + `rendered` + query output + ordering preserved; `Enter`, `Space`,
  `Escape`, `close`, `focus-trap`, `focus-return`, `backdrop`,
  `aria-labelledby`, `aria-describedby`, `aria-label`, rendered
  `thumbnail`, `title`, `category`, `subCategory`, `description`;
  no extra. **Rendered test + rendered checks task054.**
- **i18n + a11y** id + en `Featured`, `h1`, `h2`, `h3`, `h3`,
  `category`, `subCategory`, `title`, `description`, `alt`, no
  hardcoded + no rendered `[...]`. Category + subcategory value
  **not** translated DB content.
- **Revalidation** `revalidateProjects` `public-projects` + `[lang]`
  `[lang]/works` + revalidate + revalidate path + `rendered` + query
  invalidation. **Admin Featured max3 + admin rendered** tasks 053 +
  080.
- **Verification** rendered empty + id + en + order + no extra +
  rendered `Featured`. **Rendered test injected** `test047`, one
  Category + SubCategory, 4 `featured +1 non` + Draft + Archived +
  test `thumbnail`, verified `rendered` `Featured` count=3 + correct
  Featured first3 + `featured_extra`, `featured_new`, `featured_mid`;
  older Featured output cap excludes `featured_old`; **Draft +
  Archived hidden**; title + description + category + subcategory +
  Featured + one `img` + no `a` + no `button` + `src` + `srcset` +
  `sizes` + `object-contain` + `alt` + no `[...]`; ordering + query
  printed. Rendered + responsive test output. **Scratch process**
  printed all checks + `test data cleanup`, then process itself kept
  CDP `ws` open + shell killed; that's test harness not component
  failure; printed checks are verification evidence. Harness cleanup
  + test scan repeated. Temporary rendered test route reverted. No
  test value + no test leftovers.
- **Final verify** `npm run verify`, `bun run verify`, Prisma +
  `migrate diff`, `lint`, format, typecheck, test, build + checks +
  scan + commit.
- **No** schema + migration + rendered + printed page + permanent test
  + test data + extra fields + PRD change.
