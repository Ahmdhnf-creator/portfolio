# Task 046 — Expertise (Home)

- **Fase:** 4. Public Website
- **Bergantung pada:** 025
- **Spesifikasi PRD:** §5.1 Expertise; §2 tujuan kategori

## Tujuan

Section **Expertise** menampilkan **empat bidang pasti**: Graphic Design,
UI/UX Design, Web Development, App Development; i18n id/en; responsive;
tidak menambah bidang.

## Kriteria penyelesaian

- [x] Empat bidang; visual konsisten §9.1.
- [x] i18n.

## Verifikasi

Hanya empat bidang; responsive.

## Keputusan & temuan (task 046)

- Existing **`expertise`** section **order 3**; no new section; total
  Home five; **exactly four `<li>`**; no extra/skills/subfields.
- `h2 id="expertise-title"`, `aria-labelledby`; `aria-label` replaced;
  section title uses `home.sections.expertise`, `Expertise`, id
  `Keahlian`. `h2` + `h1` + rendered order.
- **Four fields persis:**
  1. Graphic Design
  2. UI/UX Design
  3. Web Development
  4. App Development
- i18n `home.expertise.graphicDesign`, `uiUxDesign`, `webDevelopment`,
  `appDevelopment`. Both `en`,`id`. Values **not translated** because
  task006 canonical table lists same values in id + en; no invented.
- **Visual konsisten §9.1:** `bg-surface`, `text-ink`, `rounded`,
  `border`, `p`, `h2`, `h3`, `gap`, `list-none`. **No color accent
  invented + no screenshot view claimed.**
- **Responsive:** `grid`, `gap`, `sm:grid-cols-2`; single column
  mobile, two column `sm+`; inherited `page-container`, `scroll-mt`.
- **No hardcoded rendered** + no extra + no `[...]` needed because
  PRD-final field names.
- **Rendered test** `en`,`id`, `count=4`, `items` exact + title +
  `aria-labelledby`, section order + no links + no extra + responsive
  1440/768/390 + no horizontal overflow + bounds.
- Full `npm run verify`, `bun run verify`, Prisma + `migrate diff`,
  checks + commit. No PRD/schema/content change + no rendered extra.
