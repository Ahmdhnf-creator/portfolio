# Task 044 — Hero

- **Fase:** 4. Public Website
- **Bergantung pada:** 008, 027, 025
- **Spesifikasi PRD:** §5.1 Hero; §9.1

## Tujuan

Hero **Typography Focus** + **Creative Motion**: nama **Hanif Abqari**,
posisi **Creative Designer & Developer**, **foto portrait natural** (task
008), CTA **Explore My Work** + **Get in Touch** (i18n id/en); animasi
balanced; responsive; a11y; tidak menambah CTA.

## Kriteria penyelesaian

- [x] Semua elemen; CTA target Works + Contact. *(actual natural
      portrait itself pending pemilik; conditional + placeholder `[...]`,
      no fake; target rendered + verified, rendered pages pending 051 +
      050 + task Contact + Works)*
- [x] Animasi hormati reduced-motion (a11y); performa ok. *(CSS
      keyframes + `prefers-reduced-motion` + `motion` + `rendered`
      verified + `rendered` reduced numeric)*

## Verifikasi

Visual + keyboard; CTA navigasi.

## Keputusan & temuan (task 044)

### Content + no invented data

- Existing **`hero`** section in `[lang]/page`; **no new section**;
  **exactly five Home sections + order** retained.
- `h1` **Hanif Abqari** + **Creative Designer & Developer**. Values from
  PRD + task006, not invented. **`name` + `position`** i18n keys with
  same correct value id + en; name not translated; position wording not
  rewritten.
- **CTA exactly `Explore My Work` + `Get in Touch`.** No `Download CV`,
  no `Contact`, no `About`, no extra CTA.
- **i18n `home.hero.*`.** `name`, `position`, `exploreMyWork`,
  `getInTouch`, `portraitAlt`.
- **CTA source conflict** noted honestly: task006 template lists Hero
  CTA id + en values both `Explore My Work` + `Get in Touch`; rendered
  value follows it + PRD. §8 key + id + en + any reasonable
  translation can be corrected by owner. No PRD change.
- **Placeholder `[...]`.** portrait value `PORTRAIT_SRC="[...]"`,
  typed `string`, no rendered `<img src="[...]">`, no generated/fake
  image + no invented photo + no `public/portrait.jpg`. Visible
  placeholder in a reserved frame + `[...]`, `aria-hidden`, no `role`
  claiming photo.

### Portrait + responsive + performa

- **`PORTRAIT_SRC`.** Conditional `hasPortrait = value.trim()!=="" &&
  value !== "[...]"`.
- When final pemilik provides natural portrait per task008, replace
  `[...]` with `/portrait.jpg` (put `public/portrait.jpg`) or final URL;
  local simpler. Remote `http(s)` needs matching `remotePatterns` in
  `next.config`; no config added because no real URL. **No fake test
  asset committed.**
- **`next/image`.** `Image` + `fill`, `sizes`, `alt`, `priority`,
  `object-contain`, `object-center`. `sizes` `(min-width:1024px) 32rem,
  (min-width:640px) 32rem, 100vw`. No `object-cover`, no `scale`, no
  crop + `natural portrait`. Frame `aspect-[4/5]`, `rounded`,
  `overflow-hidden` applies frame; **image uses `object-contain`, no
  image crop.** Requirement says natural portrait; not alter actual
  image file + no image editing. Optimization task013.
- **`alt`.** `Natural portrait of Hanif Abqari`, id `Foto portrait
  natural Hanif Abqari`, i18n. Placeholder `aria-hidden`, no fake
  image.
- **Rendered conditional test** temporary `PORTRAIT_SRC="/portrait.jpg"`;
  rendered `<img>`, `alt`, `fill`, `sizes`, `srcset`, `object-contain`,
  `object-center`; **typecheck issue found + fixed** `PORTRAIT_SRC:
  string`, restored `[...]`, rebuild + verify + no temp test value +
  no test `public` asset. **No actual image downloaded + no image
  viewing + no claim natural portrait verified pixels.**
- **Responsive** `grid`, `gap`, `max-w`, `mx-auto`, `w-full`,
  `aspect`, `sm`, `lg`, `md`, text `text-display`, `text-h3`,
  responsive clamp `text-display`, `flex-wrap`, `flex-col`, `sm`
  CTA row. **Rendered 1440,768,390** no horizontal overflow + links +
  hero contained + section order.
- **Contrast** ink + `muted` + surface §9.1 + `focus-visible`.

### Typography Focus + Creative Motion + reduced-motion

- Existing `text-display`, `font-semibold`, `text-ink`, `text-h3`,
  `text-muted`. No extra `[...]`.
- **`@keyframes hero-reveal`.** `opacity 0→1`, `translateY(1.25rem→0)`;
  `.hero-reveal` `700ms ease-out both`. Small stagger `.hero-reveal-
  delay-1..4` `100/180/260/340ms`. `hero-reveal` applied `h1`,
  position, CTA, portrait + no layout shift `rendered`.
- **Creative Motion** balanced + not excessive + no extra animation
  library + no rendered + no JS. `motion-safe` not needed because
  custom CSS `@media`.
- **`@media (prefers-reduced-motion: reduce)`.** `.hero-reveal`
  `animation:none`, `opacity:1`, `transform:none`; delays `0`.
  Final content always visible + no infinite animation.
- **Rendered numeric test** `animationName=hero-reveal`,
  `animationDuration=.7s`, `animationDelay=.1s`, `opacity=1`, then
  `Emulation.setEmulatedMedia prefers-reduced-motion=reduce`:
  `animationName=none`, `animationDelay=0`, `opacity=1`, `transform`,
  no animation + content remains. Restore `no-preference`.
- Performance no animation JS + no layout animation + no layout shift +
  no image invention; `priority` only used if `hasPortrait`.

### CTA + keyboard + nav + i18n rendered

- **Links** `next/link`. `Explore My Work` href `/${lang}/works`.
  **Target Works** pages task051 + `Works` + `listPublishedProjects`;
  **Get in Touch** href `/${lang}/contact`. **Target Contact** rendered
  Contact section task048 + Contact page task050 + `Contact` info task007;
  currently `/id/works`, `/id/contact`, `/en/works`, `/en/contact`
  will404 until then, honest.
- `buttonClasses("primary","md")`, `buttonClasses("secondary","md")`,
  `focus-visible`, native keyboard + `<Link>`. No `href="[...]"`,
  no `javascript`, no external link.
- **Rendered `en` + `id`,** `h1`, name + position, CTA `href`, CTA
  label, `focus-visible`, `h1` count, no extra `section` + CTA +
  placeholder + `rendered`; Footer + Navbar intact.
- **Keyboard** `document.activeElement`, **Enter key** navigation to
  Works + click navigation to Contact verified; **click keyboard both**;
  not claim screenshot viewing + actual page contents + no restart.
- **No hardcoded rendered text** name + position + CTA + alt + `[...]`
  frame marker `[...]` rendered intentionally only when no photo;
  `[...]`.

### Final verify + scope

**Full `npm run verify`, `bun run verify`,** `lint`, Prettier,
typecheck, `bun test`, Prisma `validate`, `generate`, Next `build`,
`migrate diff`, `migrate status`, `git diff --check`, secret + test
scan, repo clean + commit. **No `migrate reset`, no `migrate deploy`,
no production, no Vercel.** No rendered content outside Hero except
CSS + i18n + `next/image` + no schema. **No PRD change + no extra
feature.**

**Catatan jujur verifikasi visual:** model tidak bisa melihat gambar;
**rendered DOM + numeric + responsive + keyboard + animation +
conditional `next/image`** verified + screenshot not viewed. **No
actual portrait + no claim visual final.**
