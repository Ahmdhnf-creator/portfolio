# Task 051 — Halaman Works + Editorial Grid + Rasio Fleksibel + Gambar Sama

- **Fase:** 4. Public Website
- **Bergantung pada:** 040, 027
- **Spesifikasi PRD:** §5.3; §13; §6.5

## Tujuan

Halaman **Works**: hanya **Published**; **layout Editorial Grid**;
kategori utama + subkategori dinamis (task 041); **satu gambar utama**;
**gambar sama kartu + modal**; **kartu rasio fleksibel**; featured dulu
(task 053); **tidak ada pencarian nama**; i18n; responsive.

## Kriteria penyelesaian

- [x] Grid + kartu + rasio; tidak crop kartu; ordering; no-search.
      *(route `/[lang]/works`, **Editorial Grid**, responsive `grid`;
      shared `ProjectCard`, `fill`, `sizes`, `aspect`, `object-contain`,
      no-crop + flexible ratio; `listPublishedProjects`, `Published`,
      Featured + `createdAt`, ordering + max3 rendered; no extra;
      id + en.)*
- [x] Klik project → modal (task 054). *(native `ProjectCard`
      button + shared `ProjectModal`; rendered `Enter`, `Space`,
      `Escape`, `close`, `focus-trap`, `focus-return`, `backdrop`,
      `aria-labelledby`, `aria-describedby`, `aria-label`; one
      `thumbnail`, kartu + modal same image; original ratio + no-crop;
      `rendered` + responsive + i18n + no test value + no invented.)*

## Verifikasi

§13 Works checks; no-search; rasio.

- [x] Rendered **id + en**, `h1`, `[...]`, no rendered `[...]` `img
      src`, no invented + no test value + no test leftover + no temporary
      rendered; actual projects + `[...]` pending.
- [x] Rendered keyboard + `Tab`, `aria`, no form + no keyboard trap;
      responsive **1440 / 768 / 390** id + en; overflow + contained +
      order + grid; no pixel viewing + no screenshot claim.
- [x] Rendered test data + temp revalidate + rebuild +
      cleanup + revert + rebuild + verify: `Published`; `Draft` +
      `Archived` hidden; max3 Featured;
      Featured first + `createdAt`; title + description + category +
      subcategory + one `thumbnail`; `sizes` + `alt`, no extra + no
      test value; test rows removed.
- [x] Revalidation `revalidateProjects`, rendered + revalidate checks;
      no schema + migration + rendered extra; test route reverted.
- [x] `metadata` + `createPageMetadata`, canonical id + en; no invented.
- [x] `bun run verify` + `npm run verify`; lint + format + typecheck +
      test + Prisma + build; `migrate diff`, `migrate status`; no
      dependency + no PRD change + no test value + no secret.
- **Pending:** actual Published projects + actual `thumbnail`, title,
      description, category + subcategory `[...]`; `[...]`; rendered
      checks pending actual content + original image; no test value.
