# Task 049 — Halaman About (Professional Profile)

- **Fase:** 4. Public Website
- **Bergantung pada:** 003, 004, 005, 008, 025
- **Spesifikasi PRD:** §5.2; §13 navigasi About

## Tujuan

Halaman **About** gaya **Professional Profile**: Personal Introduction,
**Skills & Expertise** (kartu visual + editorial typography; daftar skill
tanpa deskripsi panjang; empat bidang), **Tools & Technologies** (**Icon
Grid**; grup Design Tools, Programming Languages, Frameworks & Libraries,
Development Tools), **foto portrait**; **+ Education/Experience jika
diputuskan task 003**; konten final task 004/005; i18n id/en; responsive;
tidak menambah bagian.

## Kriteria penyelesaian

- [x] Bagian sesuai §5.2 + keputusan task 003. *(route
      `src/app/[lang]/about/page.tsx`, Professional Profile, rendered
      **Personal Introduction**, **Skills & Expertise**, **Tools &
      Technologies**, **foto portrait**; tepat empat field Personal:
      Graphic Design / UI/UX Design / Web Development / App Development;
      tepat empat grup Tools: Design Tools / Programming Languages /
      Frameworks & Libraries / Development Tools; **Icon Grid**; no
      extra; **Education / Experience tidak ditampilkan** per task 003;
      konten final pending task 004 + task 005 + task 008.)*
- [x] i18n; a11y; responsive. *(id + en; `[...]`, no hardcoded
      rendered + no invented; `h1`, `h2`, `h3`, `aria-labelledby`,
      `scroll-mt`, `figure`, icons `aria-hidden`, `alt`, responsive
      `sm`, `max`, `grid`, `aspect`, `object-contain`, no crop;
      Contact `rendered` tidak relevan + no form.)*

## Verifikasi

§13 + checklist task 003; i18n lengkap.

- [x] `metadata` + `createPageMetadata`, `[...]`, canonical id/en;
      **no metadata konten diarang**.
- [x] Rendered **id + en**, title + intro `[...]`, Skills + Tools +
      pending item `[...]`, portrait `[...]`, no rendered `[...]`
      `img src`, no rendered `[...]`, no invented, no extra; Contact +
      Footer shared global unaffected.
- [x] Rendered keyboard + `Tab`, form check; no keyboard trap; mobile
      button test scoped; `aria`, `rendered`, responsive.
- [x] Rendered responsive **1440 / 768 / 390** id + en; overflow +
      contained + section + figure + order; **no pixel viewing** +
      screenshots unavailable; rendered DOM + numeric + keyboard
      checks; no screenshot claim.
- [x] Home **About Preview** + rendered shared About link target
      `/[lang]/about`, id + en `/id/about`, `/en/about`.
- [x] Shared dictionary `mergeWithFallback` arrays replace instead of
      recursive merge; id + en About arrays verified + existing test
      suite. No schema/migration change + no new dependency.
- [x] `bun run verify` + `npm run verify`; lint + format + typecheck +
      test + Prisma + build; `migrate diff`, `migrate status`; **no
      schema + migration change**.
- [x] No hardcoded rendered + no test value + no invented + no test
      leftover + no temporary route + no secret; `[...]` pending
      pemilik; **konten final pending task 004**, **task 005**,
      **task 008**, **no actual portrait + verified assets**, **no
      actual rendered + no actual CV**; no `Education`, `Experience`,
      `CV`, `rendered` extra, no Contact change, no scope expansion.
- **Pending content:** Personal Introduction body `[...]`; page `[...]`;
      About section `[...]`; Skills `[...]`; Tools `[...]`; portrait
      `[...]`; final id + en corrections; actual portrait `[...]`;
      `PORTRAIT_SRC="[...]"`. **Contact `[...]`, rendered pending
      other tasks.**
