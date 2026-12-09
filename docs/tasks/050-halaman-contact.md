# Task 050 — Halaman Contact

- **Fase:** 4. Public Website
- **Bergantung pada:** 007, 025
- **Spesifikasi PRD:** §5.4; §13 navigasi Contact; §3.1 kontak + CV

## Tujuan

Halaman **Contact sederhana, tanpa form kontak**: info Email, WhatsApp,
Instagram, GitHub, LinkedIn (final task 007); pengunjung bisa mengakses
tautan kontak + **mengunduh CV** (§3.1); i18n id/en; responsive; tidak
menambah fitur.

## Kriteria penyelesaian

- [x] Tidak ada form; hanya info + tautan + CV. *(rendered `[...]`;
      shared `SocialLinks` rendered only when value final; no extra; no
      contact `[...]`.)*
- [x] Email, WhatsApp, Instagram, GitHub, LinkedIn final task 007.
      *(only shared `SocialLinks`, no extra channels; value `[...]`,
      `""`, blank + `null`, `[...]` value hidden + no broken links;
      actual value pending; no invented.)*
- [x] Link ke halaman Contact + **mengunduh CV**. *(Contact page
      `src/app/[lang]/contact/page.tsx`; rendered `Download CV`, `CV_HREF`;
      `<a href={CV_HREF} download>`; `CV_HREF="[...]"`; shared source
      `src/lib/cv.ts`; Navbar + Contact + rendered CV; actual CV file +
      href pending pemilik task 008; **no fake CV** + no actual download
      without real asset.)*
- [x] i18n; a11y; responsive. *(id + en; `h1`, `aria-label`, `label`,
      `download`, `rel`, `target`, icons `aria-hidden`, responsive
      `sm`, no hardcoded rendered + no invented; Contact `[...]`.)*

## Verifikasi

§13 navigasi + §3.1; CV unduh.

- [x] Route `/[lang]/contact`, `/id/contact`, `/en/contact`; rendered
      **Contact** + intro `[...]`, rendered `[...]`, no rendered
      `[...]` SocialLinks when pending, no form; Contact + social
      `[...]`; no test value + no test invented + no test leftover.
- [x] **CV:** `href="[...]"`, `download`, `Download CV` id + en `Unduh
      CV`, `CV_HREF`, `rendered`, keyboard + Tab, `CV`; `CV_HREF`
      Navbar + Contact shared; actual `CV` file `[...]`, actual href
      `[...]`, verify download blocked pending real asset + `[...]`;
      **konten final pending**, **CV verified URLs pending**; no test
      CV + no fake CV.
- [x] SocialLinks conditional + output when final: `Email`, `WhatsApp`,
      `Instagram`, `GitHub`, `LinkedIn`; `mailto`, `wa.me`, `https`,
      `target="_blank"`, `rel="noopener noreferrer"`, `aria-label`;
      rendered checks shared source + Contact + Footer + Contact page.
- [x] Rendered responsive **1440 / 768 / 390** id + en; `rendered` +
      numeric + keyboard + no form + overflow + Contact + Footer +
      Navbar + Contact + `[...]`; no pixel viewing + no screenshot
      claim; no screenshot `[...]`.
- [x] **Contact section Home** + Footer + Navbar + Contact rendered
      regression; Home Contact `/[lang]/contact`, Footer + SocialLinks;
      Contact `[...]`.
- [x] `metadata` + `createPageMetadata`, canonical id/en + `[...]`,
      no invented metadata.
- [x] `bun run verify` + `npm run verify`; lint + format + typecheck +
      test + Prisma + build; `migrate diff`, `migrate status`; no
      schema + migration + dependency + rendered extra + PRD change.
- **Pending:** contact `[...]`, social `[...]`, Contact `[...]`;
      `[...]`, Email / WhatsApp / Instagram / GitHub / LinkedIn
      `[...]`; actual contact value + verified URL + actual CV +
      `CV_HREF` + CV name + format + location `[...]`; Contact intro
      `[...]`; owner corrections id + en; actual CV download unverified.
