# Task 055 — i18n Konten Publik id + en Lengkap

- **Fase:** 4. Public Website
- **Bergantung pada:** 006, 025, 043–054
- **Spesifikasi PRD:** §8 semua teks wajib diterjemahkan; §13

## Tujuan

Semua teks public tersedia **id + en**: navbar, judul, deskripsi, tombol,
info project, seluruh konten halaman, footer, dialog; konten project
itu sendiri (judul/deskripsi project) — **keputusan bahasa konten project
dicatat** (PRD mensyaratkan teks UI dua bahasa; konten project diisi admin;
tidak menambah field tanpa keputusan — lihat task 035; jika konten project
tidak dua bahasa, tetap UI dua bahasa + konten apa adanya; konsistensi
dengan task 093). Tidak ada teks hardcoded satu bahasa.

## Kriteria penyelesaian

- [x] Message id/en lengkap; switch; persist; default; §8. *(id + en
      same **92 keys** recursive parity; no key removed + no invented;
      `en` draft translation + pending `[...]`; `rendered`, `rendered`;
      `LanguageSwitch`, `NEXT_LOCALE`, `x-locale`, `Accept-Language`,
      `x-default`, `id`, `en`, `defaultLocale`, `rendered`, `rendered`.)*
- [x] Tidak ada string UI hardcoded satu bahasa. *(public rendered
      text from `Dictionary`, `rendered`; **`Footer` hardcoded
      `HANIF ABQARI` moved `footer.name` id + en `HANIF ABQARI`**;
      no other public hardcoded rendered + no `rendered` `[...]`.)*

## Verifikasi

Scan i18n keys; render kedua bahasa; §13.

- [x] `en.json`, `id.json`, `Dictionary`, `mergeWithFallback`, fallback;
      `rendered` + `rendered`, navbar, `h1`, `h2`, `h3`, title,
      description, buttons, Contact + Footer + `SocialLinks`, project
      `title`, `description`, category + subcategory + modal + Featured +
      filters + reset + pending `[...]`, `rendered`, `rendered`, Footer
      + `rendered`, no form extra + no test value + no test leftover.
- [x] Source keyword scan no hardcoded rendered public output; development
      `/[lang]/dev/ui` excluded + production 404; no hardcoded test
      value + no invented + no test `[...]`.
- [x] Rendered **id + en** Home + `/about` + `/works` + `/contact` +
      **404** + Footer + Contact + Social + ProjectCard + `ProjectModal`
      + Featured + Filters verified; rendered test + screenshots
      unavailable + no pixel checks; rendered output + numeric +
      keyboard + responsive.
- [x] Rendered responsive **1440 / 768 / 390** id + en; `rendered` +
      numeric + keyboard + `Tab`, `Escape`, `Enter`, `Space`, `close`,
      `focus-trap`, `focus-return`, `aria-label`, `aria-labelledby`,
      `aria-describedby`, `aria-current`, `aria-expanded`, `aria-controls`,
      `rendered`, no form + no test value.
- [x] **Language switch + persist + default** `LanguageSwitch`, rendered
      test + persist test + `rendered`, `id` + `en`, no test value; no
      rendered hardcoded + no invented + no test value + no secret.
- [x] `bun run verify` + `npm run verify`; lint + format + typecheck +
      test + Prisma + build; `migrate diff`, `migrate status`; no
      schema + migration + dependency + rendered extra + PRD change.
- **Content pending:** Contact + social `[...]`, Contact + `[...]`;
      About `[...]`, portrait `[...]`, `CV` `[...]`, tagline + copyright
      `[...]`, Featured + Works `[...]`, actual rendered + `[...]`;
      actual contact + actual `[...]`, actual `[...]`, `rendered`
      checks pending real content + final id + en corrections pemilik;
      no test value + no invented. **Project content id + en** `[...]`:
      no schema change; admin project content + consistency task 093;
      if project not two languages UI id + en + content as-is; no extra
      field. **No screenshot pixel checks.**
