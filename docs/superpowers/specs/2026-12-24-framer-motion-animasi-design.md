# Desain: Animasi & Motion Grafis dengan Framer Motion

**Tanggal:** 2026-12-24  
**Status:** Disetujui + Diimplementasi  
**Repo:** portfolio (Next.js 16.5, React 19.3, Tailwind CSS 4, App Router)

---

## Intent dan Why

Pengguna ingin web portfolio terasa lebih hidup dan ekspresif, dengan animasi di semua bagian (hero, section, kartu proyek, navbar, footer, tombol, dll.). Gaya yang diinginkan: ekspresif (memantat/menonjol, tidak cuma halus). Saat ini dasarnya sudah ada (`Reveal.tsx` dengan IntersectionObserver + CSS keyframes `hero-reveal`), tapi terbatas pada reveal sederhana saat discroll.

---

## Goals

1. Masukkan animasi masuk (entrance) dan hover ke semua section publik.
2. Gaya ekspresif: durasi singkat, easing yang lebih "bouncy", stagger antara anak elemen.
3. Tetap ringan dan tidak mengganggu keterbacaan konten.
4. Hormati `prefers-reduced-motion` (animasi dimatikan, kembali ke state final).
5. Bekerja dengan Next.js App Router (SSR + 'use client'), Tailwind 4, dan i18n (`[lang]`).

## Non-Goals

- Transisi halaman antar route (bisa menjadi task lanjutan).
- Animasi SVG morphing / canvas / WebGL.
- Animasi di panel admin (fokus dulu di situs publik).

## Anti-Goals (apakah ini gagal meski teknisnya berhasil)

- Web terasa lemot / jank karena animasi terlalu berat.
- Animasi menutupi atau mengganggu konten yang harus dibaca.
- Regresi aksesibilitas (pengguna yang nonaktifkan gerakan masih bisa menavigasi nyaman).

## Constraints

- Next.js 16.5 App Router: komponen yang pakai Framer Motion harus `'use client'`.
- Tailwind CSS 4: token warna/spasi sudah ada di `globals.css`, gunakan variabel yang sama.
- i18n: animasi tidak boleh rusak saat pemilihan bahasa berganti.
- Sudah ada `Reveal.tsx` dan `hero-reveal` — tidak dibuang paksa, bisa dipakai bersama atau diganti secara bertahap.

## Approaches (pertimbangan)

| Pendekatan | Kelebihan | Kekurangan | Keputusan |
|---|---|---|---|
| A. Perluas yang ada (CSS + Tailwind + IntersectionObserver) | Nggak ada dependensi baru, ringan, bekerja meskipun JS mati | Terbatas pada transisi sederhana, susah buat urutan/stagger rumit, kurang ekspresif | Ditolak |
| B. **Framer Motion** | Deklaratif, cocok React/Next.js, expressive dengan sedikit kode, support reduced-motion otomatis, layout transitions | Dependensi baru (bundle sedikit lebih besar), hanya jalan di client | **Dipilih** |
| C. GSAP | Paling ekspresif dan presisi, timeline-based | Berat, gaya imperatif kurang cocok dengan pola React, plugin advanced berbayar | Ditolak |

## The How (yang sudah diputuskan)

1. Pasang dependensi `framer-motion` (latest stable yang kompatibel React 19).
2. Buat shared motion variants di `src/lib/motion.ts` atau `src/components/motion/` (fade-up, stagger children, hover lift/scale, dll.), menggunakan token warna/spasi yang sudah ada.
3. Pasang Framer Motion pada:
   - Hero section (entrance reveal, mengganti/tambah ke `hero-reveal`).
   - Semua section publik (reveal saat masuk viewport via `whileInView`).
   - ProjectCard / kartu (entrance staggered + hover lift).
   - Navbar, Footer, CtaButton, Link interaktif (hover scale/underline).
4. Gunakan `AnimatePresence` untuk elemen yang masuk/keluar.
5. Tangani `prefers-reduced-motion` via `useReducedMotion()` dari Framer Motion.
6. Biarkan `Reveal.tsx` tetap ada sebagai fallback; migrasi section per section agar nggak besar-besaran sekaligus.

## What's Left to the Builder

- Nilai eksak durasi/easing per section (bisa disesuaikan saat implementasi).
- Elemen mana yang dapat hover effect vs hanya entrance.
- Breakpoint-specific penyesuaian (mobile vs desktop).

---

## Implementasi (2026-12-24)

Diimplementasi melalui 8 task (lihat `docs/superpowers/plans/2026-12-24-framer-motion-implementasi.md`):

1. **Task 1:** Pasang dependensi `framer-motion@^12` (`package.json`, `package-lock.json`).
2. **Task 2:** Buat `src/lib/motion.ts` dengan varian `fadeUp`, `staggerContainer`, `hoverLift`.
3. **Task 3:** Hero section — entrance reveal via `motion.div` + `fadeUp` + `whileInView`, tools pakai `staggerContainer`.
4. **Task 4:** AboutSection, WorkflowSection, TrustedBySection — entrance reveal via `motion.div` + `fadeUp` + `whileInView`.
5. **Task 5:** ProjectCard — entrance + hover lift (`motion.article` + `whileHover`); FeaturedSection — daftar kartu staggered (`motion.ul` + `staggerContainer`).
6. **Task 6:** Navbar — nav link hover lift (`motion.span` wrap Around `Link`); CtaButton — `motion.a`/`motion.button` + `whileHover`/`whileTap` scale.
7. **Task 7:** Footer — entrance reveal + nav/sosial link hover lift; InquiryForm — form entrance reveal; `useReducedMotion()` guard di Footer + InquiryForm; update `logging-audit.test.ts` allowed deps.
8. **Task 8:** Verifikasi akhir — 254 tes lolos, typecheck, build, lint (0 error).

File yang diubah:
- `package.json`, `package-lock.json` (dependency)
- `src/lib/motion.ts` (baru: shared variants)
- `src/lib/logging-audit.test.ts` (allowed deps + framer-motion)
- `src/components/home/Hero.tsx` + `Hero.test.tsx`
- `src/components/home/AboutSection.tsx` + `AboutSection.test.tsx`
- `src/components/home/WorkflowSection.tsx` + `WorkflowSection.test.tsx`
- `src/components/home/TrustedBySection.tsx` + `TrustedBySection.test.tsx`
- `src/components/home/ProjectCard.tsx` + `ProjectCard.test.tsx`
- `src/components/home/FeaturedSection.tsx` + `FeaturedSection.test.tsx`
- `src/components/Navbar.tsx` + `Navbar.test.tsx`
- `src/components/CtaButton.tsx` + `CtaButton.test.tsx`
- `src/components/Footer.tsx` + `Footer.test.tsx`
- `src/components/home/InquiryForm.tsx` + `InquiryForm.test.tsx`

---

## Persetujuan

Desain disetujui dan diimplementasi sepenuhnya menurut rencana di atas.
