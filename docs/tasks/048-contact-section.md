# Task 048 — Contact Section (Home)

- **Fase:** 4. Public Website
- **Bergantung pada:** 007, 025
- **Spesifikasi PRD:** §5.1 Contact section

## Tujuan

Section **Contact** di Home: cara menghubungi/tautan tautan (task 007);
**tanpa form** (form hanya tidak dipakai; halaman Contact sederhana);
i18n; responsive; tidak menambah kanal.

## Kriteria penyelesaian

- [x] Tautan kontak + sosial sesuai task 007. *(satu source
      `SocialLinks` shared Contact + Footer; hanya Email / WhatsApp /
      Instagram / GitHub / LinkedIn; `[...]`, kosong, `""`, blank,
      `null`, `[...]` value hidden + no broken links; tidak menambah
      kanal. Value final pemilik task 007 masih `[...]`.)*
- [x] Link ke halaman Contact; i18n. *(rendered `Link`
      `href={`/${lang}/contact`}`, id + en `home.sections.contact` +
      `nav.contact`, intro `home.contact.intro="[...]"`; Contact page
      target pending task 050; `href` rendered checked, target page
      belum dibuat; konten Contact + social `[...]` pending pemilik.)*

## Verifikasi

Tautan benar; tidak ada form.

- [x] `h2#contact-title`, `aria-labelledby`, `id="contact"`, `scroll-mt`;
      section 5 Contact; order hero → about-preview → expertise →
      featured-works → contact; no hardcoded rendered + no invented +
      no `[...]` rendered Contact intro output karena pending; `[...]`.
- [x] `SocialLinks`: `label`, `SocialLabels`, `SocialKey`, `SOCIAL_VALUES`
      single source; `Email`, `WhatsApp`, `Instagram`, `GitHub`,
      `LinkedIn`; `mailto`, `whatsappHref`, `wa.me`, nomor digit,
      `https://wa.me`, `https://` WhatsApp value; Instagram / GitHub /
      LinkedIn `href`, `target="_blank"`, `rel="noopener noreferrer"`,
      `aria-label`, icons `aria-hidden`; all output conditional.
- [x] Footer refactor: social internals + `Icon` + `PLACEHOLDER` +
      `isPlaceholder` + `whatsappHref` + `SOCIAL_VALUES` removed;
      `SocialLinks`; Footer rendered Contact + Footer + social + nav +
      tagline + copyright unchanged; id + en.
- [x] `bun run verify` + `npm run verify` checks `lint`, `format`,
      `typecheck`, `test`, Prisma validate + generate + build; migration
      tidak berubah.
- [x] `migrate diff`, `migrate status`, Prisma `migrate diff` checks;
      no schema/migration change.
- [x] Rendered **id + en**, empty `[...]`, placeholder hidden:
      Contact title + intro + CTA, Footer + Contact + SocialLinks no
      social links when `[...]`, `""`, blank + `null`, no rendered
      `[...]` anchor dari SocialLinks, no extra channels + no form;
      Contact + Footer output.
- [x] Rendered **test temporary value** Email output `mailto`, WhatsApp
      numeric value output `https://wa.me` + `wa.me`, Instagram / GitHub /
      LinkedIn output `https://`; Email `mailto`, WhatsApp `wa.me`,
      Instagram, GitHub, LinkedIn; both Contact + Footer; id + en;
      `aria-label` correct; keyboard CTA + social + order + Tab; no
      form. Temporary test value reverted + no test value + clean
      rebuild. **No actual contact value or verified URL is claimed.**
- [x] Rendered responsive **1440 / 768 / 390**, id + en, Contact +
      Footer + SocialLinks, overflow + contained Contact + order;
      empty + temporary test value; screenshots unavailable, rendered
      DOM + numeric + keyboard checks used; **no pixel viewing**.
- [x] No screenshot verification claimed. No rendered screenshot pixel
      checks; no test value + no test residue + no temporary route +
      no permanent test added.
- [x] No hardcoded rendered + no invented + no invented contact +
      no fake `Email`, `WhatsApp`, `Instagram`, `GitHub`, `LinkedIn`,
      no test value + no secrets; no schema + PRD change + no scope
      extra.
- **Konten pending:** Email, WhatsApp, Instagram, GitHub, LinkedIn
      `[...]`; Contact intro `[...]`; contact channel `[...]`, social
      `[...]`; actual contact value + verify URLs pending pemilik
      task 007; `[...]`.
- **Contact page pending:** task 050; Contact link target pending;
      rendered target page not verified. Contact page `[...]`.
- **Scope:** no `CV`, no contact `[...]`, no form, no extra, no
      rendered admin + no print.
