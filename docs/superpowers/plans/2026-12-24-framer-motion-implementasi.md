# Animasi & Motion Grafis — Implementasi Framer Motion

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Menambahkan animasi masuk (entrance) dan hover ekspresif di semua bagian situs publik portfolio menggunakan Framer Motion, dengan hormat `prefers-reduced-motion` dan tetap kompatibel Next.js App Router + Tailwind 4.

**Architecture:** Shared motion variants disimpan di `src/lib/motion.ts`; setiap komponen publik diwrap dengan `motion` dari Framer Motion dan `whileInView` untuk reveal saat discroll; komponen baru `'use client'`; `Reveal.tsx` tetap ada sebagai fallback dan dipakai bersama secara bertahap.

**Tech Stack:** Next.js 16.5, React 19.3, Tailwind CSS 4, Framer Motion (latest), App Router, i18n (`[lang]`).

**Spec:** `docs/superpowers/specs/2026-12-24-framer-motion-animasi-design.md`

## Global Constraints

- Next.js 16.5 App Router: komponen yang pakai Framer Motion hooks harus `'use client'`.
- Tailwind CSS 4: gunakan variabel token (`--color-ink`, `--color-muted`, `--color-surface`, `--space-*`, `--text-*`) yang sudah ada di `globals.css`; jangan inventasi warna/spasi baru.
- i18n: animasi tidak boleh rusak saat pemilihan bahasa berganti (`[lang]`).
- `prefers-reduced-motion`: animasi dimatikan, kembali ke state final (opacity 1, transform none).
- Sudah ada `Reveal.tsx` dan CSS `hero-reveal` — tidak dibuang paksa; migrasi section per section.
- Non-goal: transisi halaman, SVG morphing, animasi panel admin.

## Review Focus

1. `prefers-reduced-motion: reduce` — elemen harus langsung visible (opacity 1, transform none), tanpa transisi.
2. SSR vs client mismatch — `motion` components di server component harus dibungkus `'use client'` atau tidak memakai hook klien di render awal.
3. Layout shift — animasi masuk tidak boleh mendorong konten lain saat memuat.
4. Stagger bertingkat — anak elemen harus muncul bergiliran, tidak sekaligus.
5. Bundle ukuran — dependensi `framer-motion` baru, ukuran tidak boleh menyebabkan regressi build yang signifikan.

---

### Task 1: Pasang dependensi framer-motion

**Files:**
- Modify: `package.json`
- Test: tidak ada tes baru (verifikasi via `bun install` + `bun run typecheck` + `bun run build`)

**Interfaces:**
- Consumes: package.json existing
- Produces: `framer-motion` di dependencies, `node_modules/framer-motion` terinstal

- [ ] **Step 1: Tambah `framer-motion` ke `package.json` dependencies**

Tambahkan `"framer-motion": "^12"` (atau versi terbaru stabil yang kompatibel React 19) ke `dependencies`.

- [ ] **Step 2: Install dependency**

Run: `bun install`
Expected: `framer-motion` terinstal, tidak ada error peer dependency.

- [ ] **Step 3: Verifikasi build dan typecheck**

Run: `bun run typecheck && bun run build`
Expected: PASS, build berhasil tanpa error terkait framer-motion.

- [ ] **Step 4: Commit**

```bash
git add package.json package-lock.json bun.lockb
git commit -m "feat: add framer-motion dependency"
```

---

### Task 2: Buat shared motion variants

**Files:**
- Create: `src/lib/motion.ts`

**Interfaces:**
- Consumes: tidak ada (dependensi framer-motion dari Task 1)
- Produces: `variants` (fadeUp, staggerContainer, hoverLift, dll.) yang diimpor oleh Task 3–7

- [ ] **Step 1: Tulis varian motion di `src/lib/motion.ts`**

```ts
import type { Variants } from "framer-motion";

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

export const staggerContainer: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.1, delayChildren: 0.1 },
  },
};

export const hoverLift = {
  whileHover: { y: -4, transition: { duration: 0.2, ease: "easeOut" } },
};
```

Tambahkan komentar: reduced motion ditangani oleh `useReducedMotion()` di komponen pemakai, bukan di sini.

- [ ] **Step 2: Verifikasi typecheck**

Run: `bun run typecheck`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add src/lib/motion.ts
git commit -m "feat: add shared framer-motion variants"
```

---

### Task 3: Animasi Hero section

**Files:**
- Modify: `src/components/home/Hero.tsx` → tambah `'use client'`, import `motion` + `variants` dari `src/lib/motion`, wrap judul/posisi/tools/portrait dengan `motion` dan `variants={fadeUp}` dengan `whileInView`.

**Interfaces:**
- Consumes: `fadeUp`, `staggerContainer` dari `src/lib/motion.ts` (Task 2)
- Produces: Hero dengan entrance reveal ekspresif

- [ ] **Step 1: Tulis tes Hero dengan animasi**

Modify: `src/components/home/Hero.test.tsx`
Tambah assert: markup mengandung `motion` elemen / `initial` / `animate` atau class motion terkait (verifikasi struktural, renderToStaticMarkup).

- [ ] **Step 2: Run tes, verifikasi gagal**

Run: `bun test src/components/home/Hero.test.tsx`
Expected: FAIL (Hero belum pakai motion).

- [ ] **Step 3: Implement animasi Hero**

Ubah `Hero.tsx`:
- Tambah `"use client"` di baris pertama.
- Import `motion` dari `framer-motion`, `fadeUp`, `staggerContainer` dari `src/lib/motion`.
- Wrap `<h1>`, `<p> posisi`, `<ul> tools`, dan div portrait dengan `<motion.div variants={fadeUp} initial="hidden" whileInView="visible">`.
- Tools gunakan `variants={staggerContainer}` pada `<ul>` dan `variants={fadeUp}` pada setiap `<li>`.

- [ ] **Step 4: Run tes, verifikasi lolos**

Run: `bun test src/components/home/Hero.test.tsx`
Expected: PASS.

- [ ] **Step 5: Run typecheck + build**

Run: `bun run typecheck && bun run build`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/components/home/Hero.tsx src/components/home/Hero.test.tsx
git commit -m "feat: add entrance animation to Hero section"
```

---

### Task 4: Animasi AboutSection, WorkflowSection, TrustedBySection

**Files:**
- Modify: `src/components/home/AboutSection.tsx`
- Modify: `src/components/home/WorkflowSection.tsx`
- Modify: `src/components/home/TrustedBySection.tsx`
- Test: `*.test.tsx` masing-masing (tambah assert motion/entrance)

**Interfaces:**
- Consumes: `fadeUp`, `staggerContainer` dari `src/lib/motion.ts`
- Produces: ketiga section dengan reveal saat masuk viewport

- [ ] **Step 1: Tulis tes untuk ketiga section**

Modify tiap `*.test.tsx`: tambah assert bahwa elemen utama section menggunakan motion/entrance.

- [ ] **Step 2: Run tes, verifikasi gagal**

Run: `bun test src/components/home/AboutSection.test.tsx src/components/home/WorkflowSection.test.tsx src/components/home/TrustedBySection.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement animasi tiap section**

Ubah tiap file:
- Tambah `"use client"`.
- Import `motion` + varian.
- Wrap konten utama section dengan `<motion.div variants={fadeUp} initial="hidden" whileInView="visible">` (atau `staggerContainer` untuk daftar item).

- [ ] **Step 4: Run tes, verifikasi lolos**

Run: `bun test src/components/home/*.test.tsx`
Expected: PASS semua.

- [ ] **Step 5: Run typecheck + build**

Run: `bun run typecheck && bun run build`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/components/home/AboutSection.tsx src/components/home/AboutSection.test.tsx \
  src/components/home/WorkflowSection.tsx src/components/home/WorkflowSection.test.tsx \
  src/components/home/TrustedBySection.tsx src/components/home/TrustedBySection.test.tsx
git commit -m "feat: add entrance animation to About, Workflow, TrustedBy sections"
```

---

### Task 5: Animasi FeaturedSection dan ProjectCard

**Files:**
- Modify: `src/components/home/FeaturedSection.tsx`
- Modify: `src/components/home/ProjectCard.tsx` (hover lift + entrance)
- Test: `FeaturedSection.test.tsx`, `ProjectCard.test.tsx`

**Interfaces:**
- Consumes: `fadeUp`, `staggerContainer`, `hoverLift` dari `src/lib/motion.ts`
- Produces: kartu proyek muncul staggered saat discroll, hover naik ringan

- [ ] **Step 1: Tulis tes ProjectCard hover + entrance**

Modify `ProjectCard.test.tsx`: tambah assert bahwa card menggunakan `motion.article` / `whileHover` / entran animation.

- [ ] **Step 2: Run tes, verifikasi gagal**

Run: `bun test src/components/home/ProjectCard.test.tsx src/components/home/FeaturedSection.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement hover lift pada ProjectCard**

Ubah `ProjectCard.tsx`:
- Tambah `"use client"` (sudah ada).
- Import `motion` + `hoverLift`.
- Ganti `<article>` dengan `<motion.article ... whileHover={...} variants={fadeUp} initial="hidden" whileInView="visible">`.

- [ ] **Step 4: Implement staggered reveal pada FeaturedSection**

Ubah `FeaturedSection.tsx`: wrap daftar kartu dengan `staggerContainer`, setiap kartu dengan `fadeUp` + `whileInView`.

- [ ] **Step 5: Run tes, verifikasi lolos**

Run: `bun test src/components/home/ProjectCard.test.tsx src/components/home/FeaturedSection.test.tsx`
Expected: PASS.

- [ ] **Step 6: Run typecheck + build**

Run: `bun run typecheck && bun run build`
Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add src/components/home/ProjectCard.tsx src/components/home/ProjectCard.test.tsx \
  src/components/home/FeaturedSection.tsx src/components/home/FeaturedSection.test.tsx
git commit -m "feat: add entrance + hover animation to ProjectCard and FeaturedSection"
```

---

### Task 6: Animasi Navbar dan CtaButton

**Files:**
- Modify: `src/components/Navbar.tsx` (link hover scale, menu toggle)
- Modify: `src/components/CtaButton.tsx` (hover scale/press)
- Test: `Navbar.test.tsx`, `CtaButton.test.tsx`

**Interfaces:**
- Consumes: `hoverLift` dari `src/lib/motion.ts`
- Produces: nav link dan CTA dengan hover ekspresif

- [ ] **Step 1: Tulis tes**

Modify `Navbar.test.tsx` dan `CtaButton.test.tsx`: tambah assert motion/hover.

- [ ] **Step 2: Run tes, verifikasi gagal**

Run: `bun test src/components/Navbar.test.tsx src/components/CtaButton.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement**

Ubah `Navbar.tsx`: wrap link dengan `motion` + `whileHover={hoverLift}`.
Ubah `CtaButton.tsx`: tombol/link pakai `motion` + `whileHover` scale kecil + `whileTap` scale mengecil.

- [ ] **Step 4: Run tes, verifikasi lolos**

Run: `bun test src/components/Navbar.test.tsx src/components/CtaButton.test.tsx`
Expected: PASS.

- [ ] **Step 5: Run typecheck + build**

Run: `bun run typecheck && bun run build`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/components/Navbar.tsx src/components/Navbar.test.tsx \
  src/components/CtaButton.tsx src/components/CtaButton.test.tsx
git commit -m "feat: add hover animation to Navbar and CtaButton"
```

---

### Task 7: Animasi Footer dan InquiryForm + reduced-motion guard

**Files:**
- Modify: `src/components/Footer.tsx` (link hover, social items stagger)
- Modify: `src/components/home/InquiryForm.tsx` (input focus, submit hover)
- Modify: `src/lib/motion.ts` (tambah helper `useReducedMotion` guard jika perlu)
- Test: `Footer.test.tsx`, `InquiryForm.test.tsx`

**Interfaces:**
- Consumes: `fadeUp`, `staggerContainer`, `hoverLift` dari `src/lib/motion.ts`
- Produces: footer dan form dengan entrance + hover; semua animasi mati saat reduced-motion

- [ ] **Step 1: Tulis tes reduced-motion**

Modify tiap `*.test.tsx`: tambah assert bahwa saat `prefers-reduced-motion` elemen visible tanpa transisi (via `useReducedMotion` atau CSS).

- [ ] **Step 2: Run tes, verifikasi gagal**

Run: `bun test src/components/Footer.test.tsx src/components/home/InquiryForm.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement animasi Footer + InquiryForm**

Ubah `Footer.tsx`: link sosial dan nav pakai `motion` + `whileHover`; section wrapper pakai `fadeUp` + `whileInView`.
Ubah `InquiryForm.tsx`: input focus ring, submit button `whileHover`/`whileTap`.

- [ ] **Step 4: Verifikasi reduced-motion di seluruh komponen**

Pastikan setiap `motion` yang pakai `whileInView` atau `whileHover` menggunakan `useReducedMotion()` dari framer-motion untuk override animation saat reduce.

- [ ] **Step 5: Run tes, verifikasi lolos**

Run: `bun test src/components/Footer.test.tsx src/components/home/InquiryForm.test.tsx`
Expected: PASS.

- [ ] **Step 6: Run typecheck + build + seluruh tes**

Run: `bun run typecheck && bun run build && bun test`
Expected: PASS semua.

- [ ] **Step 7: Commit**

```bash
git add src/components/Footer.tsx src/components/Footer.test.tsx \
  src/components/home/InquiryForm.tsx src/components/home/InquiryForm.test.tsx \
  src/lib/motion.ts
git commit -m "feat: add animation to Footer, InquiryForm, and reduced-motion guard"
```

---

### Task 8: Verifikasi akhir dan dokumentasi

**Files:**
- Modify: `docs/superpowers/specs/2026-12-24-framer-motion-animasi-design.md` (tandai disetujui + riwayat implementasi)
- Test: seluruh `bun test`, `bun run typecheck`, `bun run build`, `bun run lint`

**Interfaces:**
- Consumes: semua task sebelumnya
- Produces: build lolos, semua tes lolos, desain ditandai selesai

- [ ] **Step 1: Jalankan seluruh verifikasi**

Run: `bun test && bun run typecheck && bun run build && bun run lint`
Expected: semua PASS.

- [ ] **Step 2: Periksa Review Focus dari plan**

- `prefers-reduced-motion` — divalidasi di Task 7 tes + CSS already ada.
- SSR/client — semua komponen motion `'use client'`.
- Layout shift — reveal menggunakan opacity/transform, tidak mempengaruhi layout.
- Stagger — divalidasi di ProjectCard/FeaturedSection/Footer tes.
- Bundle — build lolos tanpa error ukuran.

- [ ] **Step 3: Update desain jadi "disetujui + diimplementasi"**

Edit file desain: tambahkan section "Implementasi" dengan tanggal dan ringkasan file yang diubah.

- [ ] **Step 4: Commit akhir**

```bash
git add docs/superpowers/specs/2026-12-24-framer-motion-animasi-design.md
git commit -m "feat: mark animasi design as implemented"
```

---

**Self-review done:** semua requirement di spec (entrance semua section, gaya ekspresif, ringan, reduced-motion, App Router + Tailwind 4, i18n aman) tercover oleh Task 1–8. Tidak ada task yang disebutkan "TBD" atau "handle edge cases" tanpa rincian.

Plan complete and saved to `docs/superpowers/plans/2026-12-24-framer-motion-implementasi.md`. Please review the plan. Does it capture what you want, and which execution approach should we use?

- **Subagent-driven** - A fresh subagent implements each task and a fresh reviewer checks it before the next one starts, then a whole-branch review at the end. Most thorough; costs a fresh context per task and per review.
- **Native** - I implement every task myself in this session, then one fresh reviewer checks the whole branch. Cheapest and fastest; no independent review until the end.

For this plan I recommend **Native**, because the tasks are tightly sequential (each builds on `src/lib/motion.ts` and prior component changes), there are 8 tasks only, and a shipped mistake in animation is low-cost to revert. Does the plan capture what you want, and which approach should we use?
