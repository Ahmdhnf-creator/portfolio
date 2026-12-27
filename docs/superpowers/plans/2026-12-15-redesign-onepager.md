# One-Page Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement the owner's design (`docs/design/`) as the new public site: one long home page (Hero → About → Featured → Workflow → Trusted By → Contact → band → Footer), a restyled separate Works page, and a functional inquiry form — admin untouched.

**Architecture:** Public shell gets Big Shoulders Display + Poppins (`next/font/google`), a scoped `.public-site` wrapper (Poppins + dashed grid background), and a shared `CtaButton` (dark pill + white circle arrow). Sections become focused server components under `src/components/home/`, assembled by `src/app/[lang]/page.tsx`. The inquiry form is a client component calling a colocated server action that validates (incl. honeypot) and sends via Resend using the existing env-gated fetch pattern, addressed to the admin account email from the DB.

**Tech Stack:** Next.js App Router + React + TypeScript + Tailwind v4, next/font/google, Supabase PostgreSQL + Prisma (read-only admin email lookup), Resend HTTP API (existing pattern), Bun test.

**Spec:** `docs/superpowers/specs/2026-12-15-redesign-onepager-design.md`

## Global Constraints

- Design copy is owner-absolute: transcribe verbatim from `docs/design/` (copy pinned below); single exception owner-issued: `PROCCES` → `PROCESS`. Locale `id` = faithful translation of the same copy. No invented content anywhere.
- Owner-pending stays hidden with no broken links/values: social URL values, CV file, dropdown option lists (`projectTypes`/`budgets` arrays ship `[]` → selects not rendered), OG image.
- Admin completely untouched (components, tokens, theme, i18n-admin keys, routes).
- No new dependencies in `package.json`; no `.env*` edits (reads only); PRD untouched — deviations logged only in `docs/prd-review-matrix.md`; no migrations.
- Featured rules unchanged: `Published` only on public, Featured ≤ 3, ordering `createdAt desc`, `MAX_FEATURED` from `@/lib/project-featured`.
- All new text in both `src/i18n/messages/en.json` and `id.json`; existing test `src/i18n/admin.test.ts` ("093+096 … no bracket placeholder") must stay green; no `[...]`, no empty values.
- Public stays light-only; `--color-ink/muted/surface` tokens unchanged (contrast test `src/lib/color-contrast.test.ts` must stay green).
- Keyboard + aria + responsive class assertions for 1440/768/390 (SSR only — no browser/screenshot/pixel claims).
- Verify per task: `bunx prettier <files> --write`, then
  `cmd.exe /c "cd /d C:\Users\Lenovo\project\portfolio && bun run verify"` (expect `✓ verify complete`, 0 fail). `npm run verify` runs at Task 7.
- Commits in order, one per task, branch `rendered-task-066`; nothing pushed.
- Image optimization runs OUTSIDE the repo toolchain (scratch sharp install in `/tmp/opencode/imgtool` — never add to `package.json`); outputs committed under `public/design/`.
- Never print secrets; test env vars restored in `finally`; no scratch/test files left in repo.

## Review Focus

1. **Anchor nav from non-home pages** (`/en/works` → `/en#about`, id locale `/id#…`) — pinned in Task 2 `Navbar.test.tsx` assertions on `href="/en#…"` + `/id#…`, and no `href="…/about"`/`href="…/contact"` route links anywhere.
2. **Owner-pending content never renders** as placeholder/empty/broken — Task 2 `social-channels.test.ts` (all values placeholder → footer social list absent), Task 5 `InquiryForm.test.tsx` (empty option arrays → no `<select>`, no `[...]`), `src/i18n/admin.test.ts` stays green.
3. **Inquiry action safety** — Task 5 `actions.test.ts`: invalid email/short message/honeypot-filled → `sendInquiryEmail` NOT called; recipient null / send false → `{ ok: false }` with no raw error; `inquiry-email.test.ts`: env-gated, fetch body asserted with mocked `globalThis.fetch`, env restored in `finally`, no secret output.
4. **Admin isolation from new public styling** — Task 1 `public-design.test.ts`: `body` font rule still `var(--font-sans)` (Geist), `AdminLayout.tsx` contains none of `public-site|font-display|page-grid`, font imports present in `[lang]/layout.tsx`.
5. **Featured cap/ordering survives redesign** — Task 4 keeps `public-projects-acceptance.test.ts` green and `FeaturedSection.test.tsx` renders exactly the provided (already capped) list with `ProjectCard` + CTA href `/{lang}/works`.

---

### Task 1: Fondasi — font, utilitas CSS, CtaButton, aset gambar

**Files:**
- Modify: `src/app/[lang]/layout.tsx` (add font loaders + variables)
- Modify: `src/app/globals.css` (theme font tokens, `.public-site`, `@utility page-grid`)
- Create: `src/components/CtaButton.tsx`
- Create: `src/components/CtaButton.test.tsx`
- Create: `src/lib/public-design.test.ts`
- Create (assets): `public/design/hero-portrait.webp`, `public/design/about-portrait.webp`, `public/design/footer-portrait.webp`, `public/design/tools/{figma,inkscape,canva,html,css,javascript}.png`, `public/design/arrow.png`

**Interfaces:**
- Consumes: `docs/design/` source PNGs; `buttonClasses` pattern (not modified).
- Produces (used by Tasks 2–6):
  - `CtaButton({ href?, type?, children, className? })` → renders `<Link>` when `href` given, else `<button type={type ?? "button"}>`; shared classes: `inline-flex items-center justify-between gap-4 rounded-full bg-ink pl-6 pr-2 py-2 text-sm font-medium text-white transition-colors hover:bg-ink/90 focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:outline-none` + inner circle `flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-ink` containing arrow SVG (`aria-hidden`, `M5 12h14M13 6l6 6-6 6` stroke path).
  - CSS: `font-display` → `--font-display: var(--font-big-shoulders)`; `font-body` → `--font-body: var(--font-poppins)` (in `@theme inline`); `.public-site { font-family: var(--font-body); }`; `@utility page-grid` (dashed SVG data-URI tile, `background-size: 22rem 22rem`, line color `%23e5e5e5`).
  - Assets optimized: photos as `.webp` (hero w1600, about w1200, footer w900), tool logos `.png` w≤320, `arrow.png` as-is (113×113).

- [ ] **Step 1: Write failing tests**

`src/components/CtaButton.test.tsx` (renderToStaticMarkup):
- href variant: `renderToStaticMarkup(<CtaButton href="/en#contact">CONTACT ME</CtaButton>)` → `assert.match(html, /href="\/en#contact"/)`, `assert.match(html, /bg-ink/)`, `assert.match(html, /rounded-full/)`, `assert.match(html, /aria-hidden/)` (arrow svg), `assert.match(html, /focus-visible/)`, `assert.ok(html.includes("CONTACT ME"))`.
- button variant: `renderToStaticMarkup(<CtaButton type="submit">SEND INQUIRY</CtaButton>)` → `assert.match(html, /type="submit"/)`, `assert.doesNotMatch(html, /<a /)`.
- circle: `assert.match(html, /bg-white text-ink/)`.

`src/lib/public-design.test.ts` (read sources via `readFileSync(new URL(...), "utf8")`, pattern of `logging-audit.test.ts`):
- `[lang]/layout.tsx` contains `Big_Shoulders_Display` and `Poppins` from `next/font/google`, and both variables `--font-big-shoulders` + `--font-poppins` applied on `<html`.
- `globals.css` contains `--font-display: var(--font-big-shoulders)`, `--font-body: var(--font-poppins)`, `.public-site`, `@utility page-grid`, `data:image/svg+xml`; and `@layer base` body rule still `font-family: var(--font-sans)`.
- `src/components/AdminLayout.tsx` does NOT match `/public-site|font-display|page-grid/`.
- assets exist + each < 400 000 bytes: the 10 files listed above (via `existsSync(new URL(...))` + `statSync().size`).

- [ ] **Step 2: Run tests to verify they fail**

Run: `bun test src/components/CtaButton.test.tsx src/lib/public-design.test.ts`
Expected: FAIL — `Cannot find module './CtaButton'` / missing font imports & assets assertions.

- [ ] **Step 3: Optimize assets into `public/design/`**

Run the scratch sharp tool (already prepared at `/tmp/opencode/imgtool`; if missing: `npm init -y && bun install sharp` there — linux binaries via bun):
```bash
cd /tmp/opencode/imgtool && cat > assets.mjs <<'EOF'
import sharp from "sharp";
const src = "/mnt/c/Users/Lenovo/project/portfolio/docs/design/";
const out = "/mnt/c/Users/Lenovo/project/portfolio/public/design/";
import { mkdirSync } from "fs";
mkdirSync(out + "tools", { recursive: true });
const photos = [
  ["background home.png", "hero-portrait.webp", 1600],
  ["foto untuk section about.png", "about-portrait.webp", 1200],
  ["foto pada section terakhir.png", "footer-portrait.webp", 900],
];
for (const [f, o, w] of photos)
  await sharp(src + f).resize({ width: w }).webp({ quality: 82 }).toFile(out + o);
const tools = ["figma", "inkscape", "canva", "html", "css", "javascript"];
for (const t of tools)
  await sharp(src + `logo ${t}.png`).resize({ width: 320 }).png().toFile(out + `tools/${t}.png`);
await sharp(src + "ikon panah pada section procces.png").toFile(out + "arrow.png");
EOF
node assets.mjs
```
Expected: 10 files under `public/design/`.

- [ ] **Step 4: Implement fonts + CSS + CtaButton**

- `layout.tsx`: add
  ```ts
  const bigShoulders = Big_Shoulders_Display({ variable: "--font-big-shoulders", subsets: ["latin"] });
  const poppins = Poppins({ variable: "--font-poppins", subsets: ["latin"], weight: ["400", "500", "600", "700"] });
  ```
  and append `${bigShoulders.variable} ${poppins.variable}` to the `<html>` className (Geist variables kept).
- `globals.css`: add the two `--font-*` tokens inside `@theme inline`; add `.public-site` rule and `@utility page-grid` with the dashed-grid SVG data-URI (`<svg … width='352' height='352'><path d='M0 .5H352M.5 0V352' stroke='%23e5e5e5' stroke-dasharray='6 6' fill='none'/></svg>`), `background-size: 22rem 22rem`.
- `CtaButton.tsx`: as specified in Interfaces (server-safe, no hooks; `Link` import only when used — single component with conditional render).

- [ ] **Step 5: Run tests to verify they pass**

Run: `bun test src/components/CtaButton.test.tsx src/lib/public-design.test.ts`
Expected: PASS.

- [ ] **Step 6: Format + full verify + commit**

Run: `bunx prettier src/components/CtaButton.tsx src/components/CtaButton.test.tsx src/lib/public-design.test.ts src/app/globals.css 'src/app/[lang]/layout.tsx' public/design --write` (skip `public/design` if prettier errors on binaries — it ignores unknown types only when not explicitly listed; safer: omit `public/design`), then `bun run verify` via cmd.exe.
Expected: `✓ verify complete`, 0 fail (color-contrast + logging-audit green).
```bash
git add src/components/CtaButton.tsx src/components/CtaButton.test.tsx src/lib/public-design.test.ts src/app/globals.css 'src/app/[lang]/layout.tsx' public/design
git commit -m "feat: redesign foundation - fonts, grid utility, cta button, design assets"
```

---

### Task 2: Shell — Navbar, Footer, band, social channels

**Files:**
- Modify: `src/components/Navbar.tsx`, `src/components/Navbar.test.tsx`
- Modify: `src/components/Footer.tsx`, `src/components/Footer.test.tsx`
- Modify: `src/app/[lang]/layout.tsx` (wrap public branch; insert band)
- Create: `src/lib/social-channels.ts`, `src/lib/social-channels.test.ts`
- Create: `src/components/TalkMiniForm.tsx`, `src/components/TalkMiniForm.test.tsx`
- Create: `src/components/PortfolioBand.tsx` (assertions folded into `Footer.test.tsx`)
- Modify: `src/i18n/messages/en.json`, `src/i18n/messages/id.json`

**Interfaces:**
- Produces:
  - Nav hrefs (both locales): Home → `/{locale}`; About → `/{locale}#about`; Works → `/{locale}#works`; Contact → `/{locale}#contact`; Get In Touch → `/{locale}#contact`. `aria-current="page"` ONLY for Home when `pathname === "/{locale}"` and Works when pathname starts with `/{locale}/works`; hash links never active on their own.
  - `listSocialChannels()` in `src/lib/social-channels.ts`: `SocialKey = "email" | "whatsapp" | "instagram" | "github" | "linkedin" | "threads"`; `SOCIAL_VALUES` all `"[" + "..."]"` placeholder (move existing constants from `SocialLinks.tsx`, add `threads`); `isPlaceholder` → excluded; returns `{ key, label, href }[]` (`mailto:` for email, `wa.me` digits for whatsapp, raw value otherwise); labels passed in by caller (`Record<SocialKey, string>`).
  - Footer renders, per design: column 1 label `footer.pagesLabel` with links Home/About/Workflow(`/{locale}#workflow`)/Experience(`/{locale}#experience`)/Contact(`/{locale}#contact`); column 2 label `footer.socialPagesLabel` with text links (display font, uppercase, hairline separators) for `["instagram","linkedin","threads","github"]` filtered by `listSocialChannels` — whole column hidden when empty; photo `<Image src="/design/footer-portrait.webp" alt="" aria-hidden>` (decorative); `TalkMiniForm`; copyright kept (existing key); old name/tagline block removed (keys retained).
  - `PortfolioBand`: full-width `bg-ink` band, centered `text-display font-display text-white` value `footer.bandTitle`.
  - `TalkMiniForm` ("use client"): label `footer.talkLabel` + red `*` (`aria-hidden` span), text input (placeholder `footer.talkNamePlaceholder`), submit via `CtaButton` `footer.workTogether` → `preventDefault()` + `window.location.hash = "contact"`. No `<form action>` GET navigation.
- Dictionary keys added (en/id): `nav.getInTouch` ("Get In Touch"/"Hubungi Saya"), `footer.pagesLabel` ("PAGES"/"HALAMAN"), `footer.socialPagesLabel` ("PAGES"/"HALAMAN"), `footer.talkLabel` ("LET'S TALK"/"MARI BICARA"), `footer.talkNamePlaceholder` ("Ahmad Hanif Abqari"/"Ahmad Hanif Abqari"), `footer.workTogether` ("LET'S WORK TOGETHER"/"MARI BEKERJA BERSAMA"), `footer.bandTitle` ("PERSONAL PORTFOLIO"/"PERSONAL PORTFOLIO"), `footer.threads` ("Threads"/"Threads"), `home.hero.name` → "AHMAD HANIF" (both), `home.hero.portraitAlt` → "Portrait of Ahmad Hanif Abqari"/"Potret Ahmad Hanif Abqari".

- [ ] **Step 1: Write failing tests**

`src/lib/social-channels.test.ts`:
- `listSocialChannels(labels)` with default placeholder values → `assert.deepEqual(result, [])`.
- Temporarily… no: values are module constants — instead assert `isPlaceholder` behavior through exported helper: export `isPlaceholder` and assert `isPlaceholder("[...]") === true`, `isPlaceholder("") === true`, `isPlaceholder("https://x") === false`, and `whatsappHref`-equivalent behavior via `listSocialChannels` with an injected-values variant: give the function signature `listSocialChannels(labels, values = SOCIAL_VALUES)` so the test can pass `{ ...SOCIAL_VALUES, threads: "https://threads.net/@x", email: "a@b.co" }` → keys returned `["email","threads"]` in caller-filtered order? Order: return in `SocialKey` declaration order filtered (`email, whatsapp, instagram, github, linkedin, threads`); test asserts keys `["email","threads"]` and hrefs `mailto:a@b.co`, raw threads URL.

`src/components/TalkMiniForm.test.tsx` (renderToStaticMarkup): matches `placeholder="Ahmad Hanif Abqari"`, label text "LET'S TALK", `bg-ink` button, `focus-visible`, `type="submit"`, no `action=` attribute on the form element.

`src/components/Footer.test.tsx` (rewrite existing): for both locales — `page-container`, `flex-col` (mobile) + `md:flex-row`, `href="/{locale}#about"`, `href="/{locale}#workflow"`, `href="/{locale}#experience"`, `href="/{locale}#contact"`, NO `href="/{locale}/about"` and NO `href="/{locale}/contact"` route links, band text "PERSONAL PORTFOLIO", `font-display`, photo `src="/design/footer-portrait.webp"`, social column absent (values placeholder), `focus-visible`.

`src/components/Navbar.test.tsx` (update existing): keep assertions `page-container`, `sticky`, `hidden…md:flex`, `md:hidden`, `aria-expanded`, `aria-label`, `focus-visible`, `#main-content` skip link, no `href="[...]"`, no "Download CV"; change route assertions to `href="/en#about"`, `href="/en#works"`, `href="/en#contact"`, add `href="/en#contact"` present twice (Contact + Get In Touch) and "Get In Touch" text present; id-locale test → `href="/id#about"`, `href="/id#contact"`; add `assert.doesNotMatch(html, /href="\/en\/about"/)` and `/"\/en\/contact"/`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `bun test src/lib/social-channels.test.ts src/components/TalkMiniForm.test.tsx src/components/Footer.test.tsx src/components/Navbar.test.tsx`
Expected: FAIL (missing modules / old markup).

- [ ] **Step 3: Implement dictionary keys**

Add the 10 keys (listed in Interfaces) to `en.json` + `id.json` via a small python script (same pattern as previous tasks) preserving 2-space JSON + trailing newline.

- [ ] **Step 4: Implement `social-channels.ts`, `TalkMiniForm.tsx`, `PortfolioBand.tsx`, Footer, Navbar, layout**

- Move `SOCIAL_VALUES`/`isPlaceholder`/`whatsappHref` from `SocialLinks.tsx` into `social-channels.ts` (SocialLinks keeps working — still used until Task 5; give `SocialLinks` an internal import from the new lib to avoid duplication).
- Footer: replace name/tagline block with photo + two PAGES columns + `TalkMiniForm` + copyright; social text links use `listSocialChannels(labelsForFourKeys)` filtered to `["instagram","linkedin","threads","github"]`.
- Navbar: links array per Interfaces; remove `cvButton` + `CV_HREF`/`hasCvFile` imports; right group = Get In Touch link + `LanguageSwitch`; `isActive` per Interfaces; restyle capsule → plain bar (remove `border/bg/shadow` from the `<nav>`, keep `rounded-full` hover states on links).
- `layout.tsx` SiteShell public branch: wrap in `<div className="public-site page-grid">` containing Navbar, main, `<PortfolioBand />`, Footer (admin branch untouched).

- [ ] **Step 5: Run tests to verify they pass**

Run: `bun test src/lib/social-channels.test.ts src/components/TalkMiniForm.test.tsx src/components/Footer.test.tsx src/components/Navbar.test.tsx src/components/LanguageSwitch.test.tsx`
Expected: PASS (LanguageSwitch untouched, guards shared mock).

- [ ] **Step 6: Format + full verify + commit**

`bunx prettier` on touched files → `bun run verify` (cmd.exe) → expect `✓ verify complete`.
```bash
git add src/components/Navbar.tsx src/components/Navbar.test.tsx src/components/Footer.tsx src/components/Footer.test.tsx src/components/TalkMiniForm.tsx src/components/TalkMiniForm.test.tsx src/components/PortfolioBand.tsx src/lib/social-channels.ts src/lib/social-channels.test.ts src/components/SocialLinks.tsx 'src/app/[lang]/layout.tsx' src/i18n/messages/en.json src/i18n/messages/id.json
git commit -m "feat: redesign shell - anchor navbar, design footer, portfolio band"
```

---

### Task 3: Home sections — Hero + About (replaces old hero/about-preview/expertise)

**Files:**
- Create: `src/components/home/Hero.tsx`, `src/components/home/Hero.test.tsx`
- Create: `src/components/home/AboutSection.tsx`, `src/components/home/AboutSection.test.tsx`
- Modify: `src/app/[lang]/page.tsx` (sections 1–3 replaced)
- Modify: `src/i18n/messages/en.json`, `src/i18n/messages/id.json`

**Interfaces:**
- Consumes: assets from Task 1; dict keys.
- Produces:
  - `Hero({ labels }: { labels: (typeof en)["home"]["hero"] })` — grid `lg:grid-cols-[1.05fr_0.95fr]`; left: `<h1 className="font-display …">` with `labels.name` rendered as two lines (`AHMAD` / `HANIF` split on space, `<span className="block">`), position line, tools logo row (`/design/tools/*.png` ×6: figma, inkscape, canva, html, css, javascript — each `alt="" aria-hidden`, wrapped in decorative list); right: `<Image src="/design/hero-portrait.webp" alt={labels.portraitAlt} priority sizes="(min-width:1024px) 50rem, 100vw" />`. No CTA buttons (design has none).
  - `AboutSection({ labels }: { labels: (typeof en)["about"] })` — section `id="about"` `scroll-mt-24`, `aria-labelledby="about-title"`; label `labels.title` (small), `<h2 id="about-title" className="font-display">` `labels.headline`; photo column: 3 stacked bands `overflow-hidden` showing top/middle/bottom thirds of `/design/about-portrait.webp` (single `<Image>` per band with `object-cover` + `object-[center_top|center|center_bottom]`, only first band carries `alt={labels.portrait.alt}`, bands 2–3 `aria-hidden`); right column: `labels.personalIntroduction.title` ("MY BIO") + `.body`, then Languages block: label + rows from `labels.languages.items` (`name` — `flex-1 border-b border-dotted` spacer — `percent%`, muted).
  - `home.sections` old keys/expertise section removed from page (keys retained in JSON).
- Dictionary value changes (en/id): `about.title` → "ABOUT ME"/"TENTANG SAYA"; `about.headline` (NEW) → "CREATIVE DESIGNER AND WEB DEVELOPER"/"DESAINER KREATIF DAN PENGEMBANG WEB"; `about.personalIntroduction.title` → "MY BIO"/"BIO SAYA"; `about.personalIntroduction.body` → "Somewhere between pixels and code, that's where I do my thing. I love messing around with visuals, building cool digital stuff, and bringing ideas to life in my own way. Always curious, always creating, and never running out of things to try." / id: "Di antara piksel dan kode, di situlah saya berkarya. Saya senang bereksperimen dengan visual, membangun karya digital yang keren, dan menghidupkan ide dengan cara saya sendiri. Selalu penasaran, selalu berkarya, dan tidak pernah kehabisan hal untuk dicoba."; `about.languages` (NEW) → `{ "label": "Languages"/"Bahasa", "items": [{"name":"Arabic"/"Arab","percent":70},{"name":"English"/"Inggris","percent":50},{"name":"Indonesian"/"Indonesia","percent":100}] }`; `about.portrait.alt` → "Portrait of Ahmad Hanif Abqari"/"Potret Ahmad Hanif Abqari".

- [ ] **Step 1: Write failing tests**

`Hero.test.tsx`: renders "AHMAD" and "HANIF" as block spans; "Creative Designer & Developer"; `font-display`; `src="/design/hero-portrait.webp"` with `alt="Portrait of Ahmad Hanif Abqari"`; six tool images with `alt=""`; NO `<a`/`<button` (no CTAs); `priority` attribute present.

`AboutSection.test.tsx` (labels from `en.json`): `id="about"`; "ABOUT ME"; "CREATIVE DESIGNER AND WEB DEVELOPER"; "MY BIO"; bio substring "never running out of things to try."; three photo bands (`object-[center_top]` etc. — assert `object-position`-class fragments) with exactly one `alt="Portrait…"` occurrence; Languages rows: "Arabic" + "70%", "English" + "50%", "Indonesian" + "100%"; responsive `lg:grid-cols-` present (1440) and default single column (390/768 via absence of `sm:grid` on the languages rows — assert `grid` classes explicitly used are `lg:`-gated); `focus-visible` not required (no interactive elements) — assert NO interactive elements: `assert.doesNotMatch(html, /<a |<button/)`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `bun test src/components/home/Hero.test.tsx src/components/home/AboutSection.test.tsx` → FAIL (module missing).

- [ ] **Step 3: Add/replace dictionary values**

Python script (pattern from Task 096 fill) applying the value changes + new keys to both locales; `en.json`/`id.json` only.

- [ ] **Step 4: Implement components + rewire page**

- Build `Hero.tsx`, `AboutSection.tsx` per Interfaces.
- `page.tsx`: replace section 1 (old hero incl. `PORTRAIT_SRC`/`hasPortrait` constants + CTA links) with `<Hero labels={dictionary.home.hero} />`; replace section 2 (about-preview) with `<AboutSection labels={dictionary.about} />`; delete section 3 (expertise) entirely; keep featured + contact sections (next tasks); keep `id="main-content"` contract in layout untouched.
- Remove now-unused imports (`SocialLinks` still used by contact section until Task 5 — keep; `buttonClasses` still used by contact section — keep).

- [ ] **Step 5: Run tests to verify they pass**

Run: `bun test src/components/home/Hero.test.tsx src/components/home/AboutSection.test.tsx src/i18n/admin.test.ts src/lib/color-contrast.test.ts` → PASS.

- [ ] **Step 6: Format + full verify + commit**

`bunx prettier` touched → `bun run verify` → green.
```bash
git add src/components/home 'src/app/[lang]/page.tsx' src/i18n/messages/en.json src/i18n/messages/id.json
git commit -m "feat: redesign home - hero and about sections from design"
```

---

### Task 4: Home sections — Featured, Workflow, Trusted By

**Files:**
- Create: `src/components/home/FeaturedSection.tsx` + `.test.tsx`
- Create: `src/components/home/WorkflowSection.tsx` + `.test.tsx`
- Create: `src/components/home/TrustedBySection.tsx` + `.test.tsx`
- Modify: `src/app/[lang]/page.tsx`
- Modify: `src/i18n/messages/en.json`, `src/i18n/messages/id.json`

**Interfaces:**
- Consumes: `CtaButton` (Task 1); `listPublishedProjects()` (unchanged, still called in page with existing `.filter(featured).slice(0, MAX_FEATURED)` logic); `ProjectCard`; `arrow.png`.
- Produces:
  - `FeaturedSection({ locale, projects, labels }: { locale: Locale; projects: Project[]; labels: { featured: …; featuredWorks: …; modalClose: … } })` — section `id="works"` `scroll-mt-24` `aria-labelledby="works-title"`; centered small label `featured.label`, centered `<h2 id="works-title" className="font-display">` `featured.heading`; grid `grid gap-5 sm:grid-cols-2` (design 2-col; NOT 3) of `ProjectCard` (existing props `featuredLabel`, `closeLabel`); centered `<CtaButton href={\`/${locale}/works\`}>` `featured.cta`. Empty list → section renders heading + CTA only (no invented empty copy).
  - `WorkflowSection({ labels }: { labels: (typeof en)["home"]["workflow"] })` — section `id="workflow"` `aria-labelledby="workflow-title"`; left: label `workflow.label` + `<h2 id="workflow-title" className="font-display">` `workflow.heading`; right: bordered box `workflow.toolsLabel` + `workflow.tools` list (muted, display font); row of 4 bordered step cards (`grid gap-4 sm:grid-cols-2 lg:grid-cols-4`) each `title` + `body`, with `arrow.png` `<Image alt="" aria-hidden>` BETWEEN cards (desktop `lg:` inline; hidden `lg:hidden` on small screens — arrows decorative only); centered `<CtaButton href="#contact">` `workflow.cta`.
  - `TrustedBySection({ labels })` — section `id="experience"` `aria-labelledby="experience-title"`; centered label + centered `<h2 className="font-display">` `trusted.heading`; `grid sm:grid-cols-2` of 4 bordered cards `name` + `body`.
- Dictionary NEW keys (en/id):
  - `home.featured`: `label` "FEATURED WORK"/"KARYA UNGGULAN"; `heading` "INSIDE THE PROCESS BEHIND MY BEST WORK"/"DI DALAM PROSES DI BALIK KARYA TERBAIK SAYA"; `cta` "MORE FEATURED WORK"/"KARYA UNGGULAN LAINNYA".
  - `home.workflow`: `label` "FEATURED WORK"/"KARYA UNGGULAN" (design-verbatim duplicate — owner-confirmed design-absolute); `heading` same string as featured.heading (both locales); `toolsLabel` "TOOLS I USE :"/"ALAT YANG SAYA GUNAKAN :"; `tools` ["FIGMA","INKSCAPE","CANVA","HTML & CSS","JAVASCRIPT","GIT"] (identical both locales); `steps` 4 × `{title, body}` verbatim:
    1. "DISCOVERY & RESEARCH" / "I explore project goals, target audiences, competitors, and requirements to define the right creative and technical direction."
    2. "PLANNING & DESIGN" / "I structure the website, create user flows, wireframes, and develop visual concepts through UI/UX design and branding."
    3. "DEVELOPMENT & IMPLEMENTATION" / "I transform designs into responsive websites using clean code, interactive elements, and functional features."
    4. "TESTING & DELIVERY" / "I test functionality, optimize performance, fix issues, and deliver a polished digital experience ready for launch."
    (id: faithful translation of each)
    `cta` "CONTACT ME"/"HUBUNGI SAYA".
  - `home.trusted`: `label` "TRUSTED BY"/"DIPERCAYA OLEH"; `heading` "VARIOUS INSTITUTIONS AND EVENT"/"BERBAGAI INSTITUSI DAN ACARA"; `cards` 4 × `{name, body}`: "Laista" / "A year of creating visuals, redefining the club's identity, and bringing merchandise to life."; "Islamic Boarding School" / "One year of creating digital visuals and print designs for an educational institution."; "Mufqu" / "Led the event's visual presence, creating digital content, live graphics, stage visuals, and print materials for Mufqu."; "Lucta" / "Permanent designer, bringing fresh ideas and creative vibes to the brand through social media, merch, and product design." (names identical both locales; bodies id-translated).

- [ ] **Step 1: Write failing tests**

`FeaturedSection.test.tsx`: with 2 fixture projects (plain objects matching `ProjectCard`'s expected shape — mirror fixtures used in `ProjectCard.test.tsx`): renders both titles; heading "INSIDE THE PROCESS BEHIND MY BEST WORK"; label "FEATURED WORK"; CTA `href="/en/works"` + text "MORE FEATURED WORK"; grid `sm:grid-cols-2` present and NO `lg:grid-cols-3`; with `projects={[]}` → heading + CTA still rendered, no `ProjectCard` markup (`doesNotMatch /project-card|role="button"/` — use a distinctive class from ProjectCard fixture instead: assert `query count of <li` equals 0).

`WorkflowSection.test.tsx` (labels from `en.json`): "TOOLS I USE :" + all 6 tools; 4 step titles + body substrings ("…technical direction.", "…and branding.", "…functional features.", "…ready for launch."); arrow images `alt=""` count = 3 (between 4 cards) with `aria-hidden`; CTA `href="#contact"` + "CONTACT ME"; responsive: `lg:grid-cols-4` present (1440) and `sm:grid-cols-2` (768); `id="workflow"`.

`TrustedBySection.test.tsx`: `id="experience"`; "TRUSTED BY"; "VARIOUS INSTITUTIONS AND EVENT"; all 4 names + body substrings ("…merchandise to life.", "…educational institution.", "…for Mufqu.", "…product design."); `sm:grid-cols-2`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `bun test src/components/home/` → FAIL (3 modules missing).

- [ ] **Step 3: Add dictionary keys** (python script, both locales)

- [ ] **Step 4: Implement components + rewire page**

Replace old `featured-works` section with `<FeaturedSection …>` (query + filter + slice logic moved unchanged into page before return: `const featuredProjects = (await listPublishedProjects()).filter(p => p.featured).slice(0, MAX_FEATURED)`); append `<WorkflowSection labels={dictionary.home.workflow} />` and `<TrustedBySection labels={dictionary.home.trusted} />` before the contact section.

- [ ] **Step 5: Run tests to verify they pass**

Run: `bun test src/components/home/ src/lib/repositories/public-projects-acceptance.test.ts src/lib/project-featured.test.ts src/i18n/admin.test.ts` → PASS.

- [ ] **Step 6: Format + full verify + commit**

`bunx prettier` → `bun run verify` → green.
```bash
git add src/components/home 'src/app/[lang]/page.tsx' src/i18n/messages/en.json src/i18n/messages/id.json
git commit -m "feat: redesign home - featured, workflow, trusted by sections"
```

---

### Task 5: Contact form + route cleanup

**Files:**
- Create: `src/components/home/InquiryForm.tsx` + `src/components/home/InquiryForm.test.tsx`
- Create: `src/app/[lang]/contact-inquiry/actions.ts` + `src/app/[lang]/contact-inquiry/actions.test.ts`
- Create: `src/lib/inquiry-email.ts` + `src/lib/inquiry-email.test.ts`
- Modify: `src/app/[lang]/page.tsx` (contact section)
- Delete: `src/app/[lang]/about/`, `src/app/[lang]/contact/`, `src/components/SocialLinks.tsx`
- Modify: `src/i18n/messages/en.json`, `src/i18n/messages/id.json`

**Interfaces:**
- Consumes: `CtaButton`; `getDictionary` + `hasLocale` (i18n config); prisma import pattern used by repositories; Resend env pattern from `src/lib/security-notifications.ts` (`RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `RESEND_API_URL`, `PLACEHOLDER` guard).
- Produces:
  - `src/lib/inquiry-email.ts` (`"use server"`-safe module, server-only):
    - `getInquiryRecipient(): Promise<string | null>` — `prisma.admin.findFirst({ select: { email: true } })` → trimmed email or null (mirror prisma import used by `src/lib/repositories/*`).
    - `sendInquiryEmail(input: { to: string; subject: string; text: string }): Promise<boolean>` — exact env-gated fetch pattern of `sendResendSecurityEmail` (returns false when key/from missing/placeholder; `catch` → false; no logging of secrets/errors).
  - `src/app/[lang]/contact-inquiry/actions.ts` (`"use server"`):
    `submitInquiryAction(formData: FormData): Promise<{ ok: boolean }>`
    Order: (1) honeypot `formData.get("website")` non-empty → `{ ok: true }` WITHOUT sending; (2) `locale` → `hasLocale` else default; (3) trim `name` length 2–100; (4) `email` regex `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` ≤ 254; (5) `message` length 10–2000; (6) if `dictionary.home.contact.projectTypes.length > 0` → `projectType` required + member; same for `budgets`/`budget`; (7) `getInquiryRecipient()` null → `{ ok: false }`; (8) `sendInquiryEmail({ to, subject: \`New portfolio inquiry from ${name}\`, text })` → return its boolean. Any invalid input → `{ ok: false }` (never throw, never include raw error/detail).
  - `InquiryForm` ("use client"): props `{ labels: (typeof en)["home"]["contact"] }`; hidden `locale` input (from `useParams`? NO — pass `locale` as prop from page) + honeypot input (`name="website"`, `tabIndex={-1}`, `autoComplete="off"`, `aria-hidden`, visually hidden class); two-column grid (`sm:grid-cols-2`) matching design: FULL NAME/EMAIL ADDRESS (underline inputs: `border-b border-zinc-300 bg-transparent py-2 focus-visible:ring-2 …`), PROJECT TYPE/PROJECT BUDGET selects rendered ONLY when `labels.projectTypes`/`labels.budgets` length > 0 (first option = placeholder label when present); message textarea full width; required marker `<span className="text-red-600" aria-hidden>*</span>` after labels; submit `<CtaButton type="submit">` full width (`className="w-full"`); status line `aria-live="polite"` showing `labels.success`/`labels.error` after action resolves; `sending` state disables button.
- Dictionary NEW keys `home.contact` additions (en/id): `label` "LET'S WORK TOGETHER"/"MARI BEKERJA BERSAMA"; `heading` "LET'S CREATE SOMETHING MEANINGFUL TOGETHER"/"MARI CIPTAKAN SESUATU YANG BERARTI BERSAMA"; `fullName` "FULL NAME"/"NAMA LENGKAP"; `fullNamePlaceholder` "Your Name"/"Nama Anda"; `email` "EMAIL ADDRESS"/"ALAMAT EMAIL"; `emailPlaceholder` "Your Email"/"Email Anda"; `projectType` "PROJECT TYPE"/"JENIS PROYEK"; `budget` "PROJECT BUDGET"/"ANGGARAN PROYEK"; `budgetPlaceholder` "Select Your Budjet"/"Pilih Anggaran Anda" (design-verbatim EN incl. "Budjet" spelling — owner-absolute; flag at review); `message` "TELL ME ABOUT YOUR PROJECT"/"CERITAKAN PROYEK ANDA"; `messagePlaceholder` "Describe Your Project, Goals, and Requirments..."/"Deskripsikan Proyek, Tujuan, dan Kebutuhan Anda..." (design-verbatim EN incl. "Requirments"); `submit` "SEND INQUIRY"/"KIRIM PERMINTAAN"; `success` "Thank you! Your inquiry has been sent."/"Terima kasih! Inquiry Anda telah dikirim."; `error` "Sorry, your message could not be sent. Please try again."/"Maaf, pesan Anda tidak dapat dikirim. Silakan coba lagi."; `projectTypes` `[]`; `budgets` `[]` (both locales — owner fills later).

- [ ] **Step 1: Write failing tests**

`src/lib/inquiry-email.test.ts`:
- Save `const saved = { key: process.env.RESEND_API_KEY, from: process.env.RESEND_FROM_EMAIL, url: process.env.RESEND_API_URL }`; stub `globalThis.fetch` with a recorder returning `{ ok: true }`; in `finally` restore env (delete when was undefined) + restore fetch.
- Case env complete (`RESEND_API_KEY="rk-test"`, `RESEND_FROM_EMAIL="from@test.local"`, `RESEND_API_URL="https://resend.test"`) → `sendInquiryEmail({to:"to@test.local",subject:"s",text:"t"})` resolves true; recorder called once with URL `https://resend.test/emails`, `method:"POST"`, `headers.Authorization` present (assert header EXISTS, do not assert/echo its value beyond fixture), body JSON `from/to/subject/text` match fixtures.
- Case missing `RESEND_FROM_EMAIL` → resolves false; fetch NOT called.
- `getInquiryRecipient()` → covered in actions test via mock (skip prisma here to avoid double-mocking).

`src/app/[lang]/contact-inquiry/actions.test.ts` (mirror module-mocking pattern of `src/app/[lang]/admin/projects/create/actions.test.ts`): `mock.module("@/lib/inquiry-email", …)` returning `getInquiryRecipient: async () => "owner@test.local"` and `sendInquiryEmail: async (input) => { sent.push(input); return true; }`:
- valid FormData (locale "en", name "Jane Doe", email "jane@example.com", message "A project about a new portfolio site." (≥10), website "") → `{ ok: true }`, `sent.length === 1`, `sent[0].to === "owner@test.local"`, subject contains "Jane Doe".
- invalid email → `{ ok: false }`, `sent.length === 0`.
- message length 5 → `{ ok: false }`, no send.
- honeypot "spam" → `{ ok: true }`, `sent.length === 0`.
- recipient null (re-mock or parameterized second describe — use a separate `test` with its own mock override) → `{ ok: false }`.
- `sendInquiryEmail` false → `{ ok: false }` and result contains no `"Error"`/stack text (`assert.equal(Object.keys(result).length, 1)`).

`src/components/home/InquiryForm.test.tsx` — `mock.module("@/app/[lang]/contact-inquiry/actions", () => ({ submitInquiryAction: async () => ({ ok: true }) }))` before importing component; renderToStaticMarkup with `en` labels:
- `assert.match(html, /FULL NAME/)` + `Your Name` placeholder; `EMAIL ADDRESS`; `TELL ME ABOUT YOUR PROJECT`; `SEND INQUIRY`; `type="submit"`; honeypot input present with `name="website"`; NO `<select` (empty option arrays); `aria-live`; `assert.doesNotMatch(html, /\[\.\.\.\]/)`; required asterisks `text-red-600`; responsive: form grid `sm:grid-cols-2` present; labels associated (`<label for=` count ≥ 3).

- [ ] **Step 2: Run tests to verify they fail**

Run: `bun test src/lib/inquiry-email.test.ts 'src/app/[lang]/contact-inquiry/actions.test.ts' src/components/home/InquiryForm.test.tsx` → FAIL (modules missing).

- [ ] **Step 3: Implement `inquiry-email.ts` + `actions.ts`**

As specified in Interfaces (env-gated fetch copied structurally from `security-notifications.ts`; prisma import mirroring repositories).

- [ ] **Step 4: Implement `InquiryForm` + contact section + dictionary**

- Add `home.contact` keys (python script, both locales).
- `page.tsx` contact section → `id="contact"` stays; content: label `home.contact.label`, `<h2 id="contact-title" className="font-display">` heading, `<InquiryForm labels={dictionary.home.contact} locale={lang} />`; remove `SocialLinks` + `buttonClasses` usage + `home.contact.intro` rendering (key retained).

- [ ] **Step 5: Delete obsolete routes/component + verify no stale links**

```bash
rm -rf "src/app/[lang]/about" "src/app/[lang]/contact" src/components/SocialLinks.tsx
grep -rn '}/about\|}/contact\|SocialLinks' src --include='*.ts' --include='*.tsx'
```
Expected: NO matches (only literal fixtures may remain: `src/proxy.test.ts` and `src/i18n/metadata.test.ts` contain `"/en/about"` strings — those match a `grep -rn '/about' src` sweep; confirm the href-pattern greps above are clean and leave those two test files untouched).

- [ ] **Step 6: Run tests to verify they pass**

Run: `bun test src/lib/inquiry-email.test.ts 'src/app/[lang]/contact-inquiry/actions.test.ts' src/components/home/ src/i18n/admin.test.ts src/proxy.test.ts src/i18n/metadata.test.ts` → PASS.

- [ ] **Step 7: Format + full verify + commit**

`bunx prettier` → `bun run verify` → green (build now excludes deleted routes; `generateStaticParams` unchanged).
```bash
git add 'src/app/[lang]/contact-inquiry' src/lib/inquiry-email.ts src/lib/inquiry-email.test.ts src/components/home 'src/app/[lang]/page.tsx' src/i18n/messages/en.json src/i18n/messages/id.json
git rm -r "src/app/[lang]/about" "src/app/[lang]/contact" src/components/SocialLinks.tsx
git commit -m "feat: redesign contact - inquiry form via resend, remove about/contact routes"
```

---

### Task 6: Works page restyle

**Files:**
- Modify: `src/app/[lang]/works/page.tsx`
- Modify: `src/components/WorksCategoryNav.tsx` (styling only), `src/components/WorksCategoryNav.test.tsx` (only if class assertions change)
- Modify: `src/components/ProjectCard.tsx`, `src/components/ProjectCard.test.tsx` (only if a pinned class must change)

**Interfaces:**
- Consumes: `font-display`, `CtaButton` not needed; existing `works.categories` keys unchanged.
- Produces: Works page matches the new design language with behavior untouched: `<h1 id="works-title" className="font-display …">` (keep text `dictionary.nav.works`), category tiles keep `grid-cols-1 sm:grid-cols-3` + `aria-current` + counts (existing `WorksCategoryNav` tests must pass UNMODIFIED unless a purely stylistic class assertion needs updating — prefer keeping classes), grid `sm:grid-cols-2 lg:grid-cols-3` retained, ProjectCard chrome reduced to design style: image with `border border-zinc-200`, title `text-h3 font-medium`, subtitle muted, no outer card border/background/rounding beyond what design shows (keep `next/image` `sizes`/`quality` attributes intact — pinned by tests), Featured badge kept (PRD requirement).

- [ ] **Step 1: Write failing test (small delta)**

Add to `src/components/WorksCategoryNav.test.tsx` (new test): tile label carries `font-display` class (render → `assert.match(html, /font-display/)`).

- [ ] **Step 2: Run to verify FAIL**

Run: `bun test src/components/WorksCategoryNav.test.tsx` → FAIL.

- [ ] **Step 3: Implement restyle**

- Works `h1` + `WorksCategoryNav` labels → add `font-display`; `ProjectCard` container per Interfaces (read current file first; change only chrome classes, not image attrs/structure).

- [ ] **Step 4: Run affected tests**

Run: `bun test src/components/WorksCategoryNav.test.tsx src/components/ProjectCard.test.tsx src/components/ProjectModal.test.tsx src/lib/works-categories.test.ts src/lib/repositories/public-projects-acceptance.test.ts` → PASS, with `WorksCategoryNav.test.tsx` existing assertions unmodified.

- [ ] **Step 5: Format + full verify + commit**

`bunx prettier` → `bun run verify` → green.
```bash
git add 'src/app/[lang]/works/page.tsx' src/components/WorksCategoryNav.tsx src/components/WorksCategoryNav.test.tsx src/components/ProjectCard.tsx
git commit -m "feat: redesign works page to new design language"
```

---

### Task 7: Dokumentasi deviasi + verifikasi final

**Files:**
- Modify: `docs/prd-review-matrix.md`

**Interfaces:**
- Consumes: all completed tasks; builder-check decisions recorded in spec.
- Produces: matrix rows (§-referenced, same style as existing entries) for: contact form (PRD §Contact "tidak menggunakan form kontak" → deviation, owner option 1); routes `/about` `/contact` deleted (no redirects — site unpublished, internal links all updated); Expertise section + Skills/Tools About lists + navbar Download CV removed (design-absolute; dictionary keys retained); fonts Big Shoulders/Poppins; owner photos in `public/design/`; Threads social channel added (value pending); recipient = admin account email from DB, gated by existing Resend env (`RESEND_FROM_EMAIL` may be unset → graceful failure, env owned by owner — "contact menyusul"); honeypot-only spam guard (no rate-limit table — migrations out of scope); dropdown option lists pending owner; design-verbatim spelling kept: "Budjet", "Requirments" (flagged for owner), "PROCCES"→"PROCESS" per owner; Workflow section label+heading duplicate of Featured kept per design-absolute; footer name/tagline block removed, copyright retained.

- [ ] **Step 1: Update matrix** with rows above (concise, existing table style).

- [ ] **Step 2: Full verification (both runners)**

```bash
bunx prettier docs/prd-review-matrix.md --write
cmd.exe /c "cd /d C:\Users\Lenovo\project\portfolio && bun run verify"   # expect ✓ verify complete, 0 fail
cmd.exe /c "cd /d C:\Users\Lenovo\project\portfolio && npm run verify"   # expect ✓ verify complete, 0 fail
```

- [ ] **Step 3: Final scans**

```bash
git diff --check
git status --short            # expected: only docs/prd-review-matrix.md staged/modified pre-commit
git diff --stat               # confirm no .env*, no package-lock.json, no bun.lock, no prisma/
grep -rn '\[\.\.\.\]' src/i18n/messages/   # expected: no output
```
Expected: no `.env*` change, no lockfile change, no secrets, no leftover scratch files in repo (scratch lives in `/tmp/opencode`).

- [ ] **Step 4: Commit**

```bash
git add docs/prd-review-matrix.md
git commit -m "docs: redesign deviations matrix + final verification"
```

---

## Design-verbatim decisions (owner-absolute; flagged at plan review, implemented as-is)

- Workflow section label + heading are literal duplicates of Featured ("FEATURED WORK" / "INSIDE THE PROCESS BEHIND MY BEST WORK").
- Form placeholder spelling "Select Your Budjet" and "…and Requirments..." (only "PROCCES"→"PROCESS" was revised by owner).
- Footer column headers both "PAGES" (second column lists socials); footer name/tagline block dropped (not in design), copyright line retained (not shown in design but owner-approved text).
- Dropdown option lists + all social URL values + CV + OG image remain owner-pending; renders hidden/absent until provided.
