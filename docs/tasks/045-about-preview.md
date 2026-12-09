# Task 045 — About Preview (Home)

- **Fase:** 4. Public Website
- **Bergantung pada:** 004, 025
- **Spesifikasi PRD:** §5.1 About Preview

## Tujuan

Section **About Preview**: pengenalan singkat + arahkan ke halaman About;
i18n id/en; responsive; tidak menambah fitur.

## Kriteria penyelesaian

- [ ] Konten final task 004; link ke About. *(struktur + link +
      rendered + verified; intro + CTA value `[...]`, **konten final
      pending pemilik + task004 `[...]`;** tidak mengarang. Link target
      `/id/about` + `/en/about`, rendered pending **task049**.)*
- [x] i18n.

## Verifikasi

Link ke `/about`; konten sesuai. *(rendered id + en `/about`, target
      + keyboard + order + no extra + responsive verified; **konten
      `[...]` bukan konten final**; `/id/about` + `/en/about` `404`
      sampai task049.)*

## Keputusan & temuan (task 045)

- Existing **`about-preview`** section + order **2**; no new section.
- **About Preview content.** `home.aboutPreview.intro`,
  `home.aboutPreview.cta`, id + en, value `[...]`. Content source
  required task004 `Teks perkenalan bagian About` + `About intro` /
  `About Preview CTA`, which are `[...]`; **no invented + no reuse
  invented Hero + no rendered `[...]` fake content.**
- **Content key `intro`,** not rendered `name`, no `[...]`.
- **CTA.** `Link` + `buttonClasses("secondary","md")`, `[...]`,
  href `/${lang}/about`, `focus-visible`. No extra CTA. **Target About
  rendered + navbar Contact etc.** About rendered pending task049;
  rendered `/id`,`/en`.
- **Responsive + i18n + a11y** `scroll-mt`, `max-w`, `flex`, `items-
  start`, `gap`, `md`, inherited.
- **Verification** rendered `en` + `id`, `h1`, order + section count +
  intro + CTA + `href` + no extra + `focus-visible`, keyboard Enter
  navigation + responsive 1440/768/390 + no horizontal overflow +
  rendered + verify. No pixel view.
- Full `npm run verify` + `bun run verify` + Prisma + `migrate diff` +
  scan + commit. No PRD/schema/migration/rendered extra.
