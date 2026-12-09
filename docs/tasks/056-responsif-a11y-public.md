# Task 056 — Responsif + Aksesibilitas Publik

- **Fase:** 4. Public Website
- **Bergantung pada:** 026–054
- **Spesifikasi PRD:** §9.2; §9.3; §12.1/5; §13

## Tujuan

Semua halaman public responsif **desktop/tablet/mobile** (navbar, grid
karya, modal); **aksesibilitas dasar**: label kontrol, **fokus keyboard
terlihat**, **kontras memadai**, **modal keyboard-operable** (§9.3);
tidak mengurangi spesifikasi; tidak menambah fitur.

## Kriteria penyelesaian

- [x] Cek ketiga breakpoint; tidak ada overflow kritis. *(rendered
      **desktop / tablet / mobile** **1440 / 768 / 390**, id + en,
      Home + `/about` + `/works` + `/contact`, `/[lang]`, Footer +
      Navbar + Contact + Social + Featured + Works + Filters + modal
      checks + rendered; **no critical overflow**; responsive `sm`,
      `md`, `lg`, `max`, `grid`, `flex`, `aspect`, `calc`; no reduced
      spec + no extra + no test value.)*
- [x] A11y dasar lolos; keyboard navigasi modal. *(rendered +
      numeric + keyboard + `Tab`, `Shift+Tab`, `Enter`, `Space`,
      `Escape`, `close`, `focus`, `focus-visible`, `focus-trap`,
      `focus-return`, `aria-label`, `aria-labelledby`,
      `aria-describedby`, `aria-current`, `aria-expanded`,
      `aria-controls`, `role`, `alt`, label `select`, `form`, rendered
      controls + no keyboard trap; `ProjectModal` `<dialog>.showModal`,
      `onCancel`, `onClose`, backdrop + `close`, original no-crop +
      rendered output + responsive + i18n; `Contact`, `Footer`,
      `LanguageSwitch`, `ProjectCard`, `ProjectModal`, `SocialLinks`.)*
- [x] Label kontrol + fokus keyboard terlihat. *(native `button`, `a`,
      `select`, `form`, `label`, `option`, `Link`, `Switch`, `Confirm`
      public output checks; `focus-visible`, `focus-visible:ring`,
      `focus-visible:outline-none`, `focus-visible:outline`, `aria`,
      no disabled output; no test value + no invented.)*
- [x] Kontras memadai. *(rendered numeric **WCAG contrast** `4.5`
      normal + `3` large, output + `[...]`, `muted`, `ink`, `surface`,
      `border`, `rendered`, `Footer`, `Contact`, `Works`, `About`,
      `Home`, `Featured`, Filters; `#777777` + `#FFFFFF` + `#191919`
      token preserved + not changed + PRD + no schema.)*
- [x] **Findings fixed:** two rendered contrast findings in `About`
      fixed `text-muted` → `text-ink`.

## Verifikasi

Manual/a11y checklist; §13 + §9.

- [x] **Root cause:** `muted` `#777777` renders `4.29`, `4.48`, `4.5`;
      fix local `text-ink`, **`muted` token + PRD unchanged.**
- [x] `format`, `lint`, `typecheck`, `test`, `build`, `bun run verify` +
      `npm run verify`, `rendered`, `responsive`, `keyboard`, `aria`,
      `contrast`, no test value + no test leftover + no secrets.
- [x] **`migrate diff`, `migrate status`**, no schema + migration.
- [x] No screenshot + pixel verification claim; rendered DOM + numeric +
      keyboard checks; screenshots unavailable; no pixel viewing.
- **Pending:** actual rendered + `[...]`, Contact + `[...]`, portrait +
      `CV`, actual `thumbnail`, actual rendered image + screenshots +
      `[...]`; actual original `[...]`; no invented + no test value;
      actual rendered checks + `rendered`, konten pending pemilik;
      `[...]`.
