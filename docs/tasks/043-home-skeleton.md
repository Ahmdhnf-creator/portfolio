# Task 043 — Home: Skeleton + Urutan Section

- **Fase:** 4. Public Website
- **Bergantung pada:** 027
- **Spesifikasi PRD:** §5.1; §13

## Tujuan

Halaman **Home** dengan urutan section pasti: **1 Hero, 2 About Preview,
3 Expertise, 4 Featured Works, 5 Contact**; navbar/footer; responsive;
i18n id/en. Tidak menambah section.

## Kriteria penyelesaian

- [x] Struktur sections benar; konten diisi task 044–048.
- [x] i18n; responsive.

## Verifikasi

Urutan DOM sesuai §5.1; §13 navigasi Home.

## Keputusan & temuan (task 043)

- **`src/app/[lang]/page.tsx`.** Keep `generateMetadata`; replace old
  scaffold `[Portfolio Title]` rendered placeholder + content with
  **exactly five** `<section>` in order, no extra.
  1. `id="hero"`, `aria-label`, **task044 Hero**
  2. `id="about-preview"`, `aria-label`, **task045 About Preview**
  3. `id="expertise"`, `aria-label`, **task046 Expertise**
  4. `id="featured-works"`, `aria-label`, **task047 Featured Works**
  5. `id="contact"`, `aria-label`, **task048 Contact**
- **Content `[...]`,** no invented copy, no rendered placeholder + no
  rendered `[...]` inside section. Final content per tasks 044–048.
  **No `h1` added;** Hero task044. **No rendered `meta` removal**;
  `generateMetadata` `meta.title` + `meta.description` `[...]`.
  Metadata task031 unaffected. No Featured rendered + no Home Featured
  content + no Category rendered.
- **Sections are actual `<section>`,** order in DOM source + runtime.
  No `header`, `footer`, `article`, `aside`, extra `section`, extra
  blocks. **No name search + no rendered extra feature.**
  `scroll-mt-24`, `gap`, `py`, `md`, `page-container`, `flex`,
  `flex-col`, `md:gap`, `md:py` responsive + sticky `scroll-margin`.
  Existing `<main class="page-container flex-1 py-10">`. No rendered
  restriction `min-h`.
- **Navbar + Footer.** already rendered `[lang]`, unaffected + tested.
- **i18n id + en.** `home.sections.hero`, `aboutPreview`, `expertise`,
  `featuredWorks`, `contact` added both. Values are translated section
  labels, not product facts. `en` `Hero`, `About Preview`, `Expertise`,
  `Featured Works`, `Contact`; `id` `Pembuka`, `Pengenalan`, `Keahlian`,
  `Karya Unggulan`, `Kontak`. All rendered text id + en `aria-label`;
  no hardcoded + no other text. `Record<Locale,Dictionary>` typecheck
  enforces key parity.
- **What section IDs are** my call (no PRD anchor name conflict).
  `about-preview`, `featured-works` match section name + revalidation
  `[lang]`; Featured Works `rendered` pending. Contact `#contact`,
  Hero `#hero`. No hardcoded CTA + no added anchors.
- **Rendered verification** production + Edge/CDP + no screenshot
  viewing needed for DOM order; can't view pixels + no screenshot
  claim. **No hardcoded rendered + no no-screen check**.
  - `/en`, `/id`. **exactly `section` count 5 + order + no extra**.
  - **aria-label** id + en. `lang`, `html`, `main`, `page-container`.
  - **`section.innerHTML === ""`.**
  - `header nav`, `footer`, `HANIF ABQARI`, Footer + Navbar.
  - **1440,768,390:** `scrollWidth - innerWidth` no horizontal
    overflow; `rect.left`,`rect.right` + `right <= innerWidth + 1`,
    section order + id; `md`, mobile.
- **Navbar + §13 navbar** Home, About, Works, Contact, Download CV +
  language + sticky + mobile verified + recorded tasks028 + rendered
  here. Navbar Contact `/[locale]/contact`, About `/[locale]/about`,
  Works `/[locale]/works`; **target pages pending 049,050,051**;
  **Contact section on Home `#contact` + Contact rendered task048**,
  **Featured + Works rendered tasks 047 + 051**, **About rendered 049**.
- **Full verify** `npm run verify` + `bun run verify`, Prisma + format
  + typecheck + test + build; `migrate diff` no schema change;
  no test value + no secret + no rendered temp + no `.next` committed.
- **Scope:** no PRD change + no menu + no i18n extra key outside
  `home.sections` + no rendered content + no hero + no animations + no
  portrait + no CTA + no project + no rendered filter + no revalidation
  change + no scaffold rendered outside Home + no test permanent + no
  `brainstorming` ask because PRD + ordered task + explicit `lanjut`
  + one clear implementation.
