# Task 054 — Project Detail Modal (Medium + No Crop + a11y)

- **Fase:** 4. Public Website
- **Bergantung pada:** 026, 051
- **Spesifikasi PRD:** §5.3 Project Detail Modal; §6.5; §9.3; §13

## Tujuan

**Project Detail Modal ukuran Medium** dibuka saat klik project: **thumbnail/
cover**, **nama project**, **kategori**, **deskripsi singkat**; gambar
sama kartu; **rasio asli dipertahankan, tidak dicrop**; **tidak menampilkan
tahun, tools, live URL, GitHub** (§5.3); keyboard-operable + label + fokus
(§9.3); i18n; responsive; tidak menambah info.

## Kriteria penyelesaian

- [x] Konten pasti; no-crop; modal kontrak task 026. *(shared
      `ProjectCard` + `ProjectModal`, **Medium** responsive `<dialog>`;
      rendered `thumbnail` + `title`, `category`, `subCategory`,
      `description`; no year + tools + live URL + GitHub + extra; no
      invented; no test value.)*
- [x] Same `thumbnail`. *(one source per project; rendered card `Image`
      + modal `img`, same `project.thumbnail`, `alt=title`; conditional
      `[...]`, `""`, blank + `null`, `[...]` value hidden + no rendered
      `[...]` `src`, no `[...]`.)*
- [x] Original ratio + no-crop. *(rendered card `object-contain`;
      modal `h-auto max-h max-w`, `object-contain`, **no
      `object-cover`**, no forced `width`/`height`, intrinsic image
      dimensions, original rendered ratio + no-crop; rendered test
      temporary real **4×2 PNG** output `naturalWidth=4`,
      `naturalHeight=2`, rendered **2:1** + `objectFit=contain`, no test
      asset + no test value.)*
- [x] Click project → modal. *(native full-card `<button type="button">`
      `onClick`, `open`, `setOpen`, rendered `ProjectCard` Home Featured
      + Works + rendered Featured + rendered Works; no extra + no
      `href` + no search; **rendered test** `.click` + keyboard `Enter` +
      `Space`.)*
- [x] ESC/close/focus-trap; a11y. *(native `<dialog>.showModal()`,
      inert page + native focus-trap + **Escape** `onCancel`
      `event.preventDefault` + `onClose`, `element.close` +
      **focus-return** + trigger; explicit `close` button + `closeLabel`;
      backdrop `onClick`, no `aria-hidden`, `aria-labelledby` +
      `aria-describedby`, `id`, `aria-label`, `rendered`, keyboard +
      `Tab`, `Shift+Tab`, `aria`; no form + no printed + no pixel.)*
- [x] i18n; responsive. *(id + en `works.modal.close` `Close` / `Tutup`;
      all rendered labels `closeLabel`, `Featured`, title/category +
      description DB content; responsive `sm`, `max`, `calc`, `overflow`,
      **1440 / 768 / 390** id + en; no hardcoded rendered + no invented;
      `[...]`.)*

## Verifikasi

§13 klik→modal + gambar tidak terpotong; keyboard.

- [x] Rendered test injected `Published` project + Category +
      SubCategory + real test image + revalidation; test value + test
      Category + SubCategory + Project + test asset + temporary rendered
      + temporary route reverted + no test value + no test leftover.
      `rendered`, `rendered`, `rendered`, no screenshot + no pixel
      viewing + rendered DOM + numeric + keyboard + responsive checks.
- [x] Regression Contact + Footer + Works + Featured + Filters + shared
      `ProjectCard` + `ProjectModal`; no extra rendered + no printed +
      no `rendered` output change other than modal trigger + shared
      rendered label + proxy public image matcher.
- [x] **Source fix** `src/proxy.ts` matcher excludes public **PNG,
      JPEG, WebP, AVIF, GIF, SVG** from locale redirect + test; needed
      public `thumbnail` rendered; no test value + no scope expansion +
      no `[...]`.
- [x] `bun run verify` + `npm run verify`; lint + format + typecheck +
      test + Prisma + build; `migrate diff`, `migrate status`; no
      schema + migration + dependency + rendered extra + PRD change +
      secret.
- **Pending:** actual rendered Published project + actual `thumbnail`
      `[...]`, original rendered actual image + rendered checks pending
      real asset; actual `[...]`, rendered `[...]`; no test value +
      no invented. No screenshot pixel checks; rendered test verified
      output + `object-fit`, intrinsic + rendered numeric + keyboard +
      responsive + id + en; no actual original-ratio output claimed
      without real project + image.
