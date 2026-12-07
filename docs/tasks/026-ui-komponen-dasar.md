# Task 026 — Sistem Komponen UI Dasar

- **Fase:** 1. Scaffold
- **Bergantung pada:** 019, 009 (setelah 012)
- **Spesifikasi PRD:** §9.1; §9.3; §6.3/§6.7 dialog wording; §12.8

## Tujuan

Komponen dasar reusable: Button, Input, Select, Dialog/Confirm, Toast,
Card, Badge, Switch, Form field; **dialog konfirmasi** generik; aksesibel
(label, fokus keyboard, kontras, modal keyboard-operable §9.3); i18n-ready;
**tidak menambah fitur produk**.

## Kriteria penyelesaian

- [x] Komponen + variant dasar; styling Tailwind sesuai §9.1
      (`#FFFFFF` bg, `#191919` teks utama, `#777777` sekunder, aksen multicolor terarah).
- [x] ConfirmDialog kontrak (judul/pesan/tombol) siap pakai task delete/logout.
- [x] Toast feedback siap (task 074).

## Verifikasi

Render demo/Storybook-lite atau usage di halaman; keyboard navigable.

## Keputusan & temuan (task 026)

- **Token warna PRD §9.1** didefinisikan di `src/app/globals.css`
  (`@theme inline`): `--color-ink: #191919` (teks utama), `--color-muted:
  #777777` (sekunder), `--color-surface: #FFFFFF` (latar) → utilitas
  `text-ink`/`text-muted`/`bg-surface`. Pembersihan palet/typography
  menyeluruh + hapus auto-dark bawaan scaffold = **task 027**.
- **9 komponen di `src/components/ui/`** (+ barrel `index.ts`), semua
  tanpa teks hardcoded (label/pesan diteruskan pemanggil = **i18n-ready**):
  - `Button` — variant `primary`/`secondary`/`ghost`/`danger`, size
    `sm`/`md`, `buttonClasses()` untuk komposer link; semua interactive
    punya `focus-visible:ring` (§9.3 fokus terlihat).
  - `Input`, `Select` (native + chevron), `Switch` (native checkbox
    `role="switch"` — Space/keyboard bawaan) — kontrol murni.
  - `FormField` — label + hint + error inline; menyuntikkan `id`,
    `aria-describedby`, `aria-required`, `aria-invalid` ke child
    (error `role="alert"` — pola inline field error task 012).
  - `ConfirmDialog` — **kontrak persis kriteria**: `open`, `title`,
    `message`, `confirmLabel`, `cancelLabel`, `onConfirm`, `onCancel`,
    plus `tone: default|danger` dan `busy` (untuk request async delete).
    **`<dialog>` native + `showModal()`** → modal keyboard-operable
    bawaan HTML (§9.3): Escape (event `cancel` → `preventDefault` +
    tutup via state), sisa halaman inert (fokus terkunci), fokus kembali
    ke pemicu setelah tutup, klik backdrop = klik `<dialog>` (target
    sama). Siap menerima kata PRD persis §6.3 (Batal/Hapus) dan §6.7
    (Batal/Logout) dari pemanggil.
  - `ToastProvider` + `useToast()` — `show({message, tone, durationMs})`
    / `dismiss(id)`; tone `success`/`error`/`info`; **`durationMs`
    opsional — tanpa itu toast tidak auto-dismiss**, karena durasi
    konkret adalah kewenangan **task 074** (ruling task 012: "durasi
    diatur task 074, bukan diarang"). `closeLabel` **wajib** dari
    pemanggil (i18n §8, tidak ada "Close" hardcoded). `role="alert"`
    untuk error, `role="status"` untuk lainnya (pengumuman pembaca
    layar). Belum dipasang di layout (mounting = task 074).
  - `Card`, `Badge` (tone `neutral`/`success`/`warning`/`danger`/`info` —
    aksen multicolor terarah §9.1; pemetaan warna status final = task
    render status).
- **Aksen merah `red-600`** untuk `danger` (button + dialog delete):
  PRD tidak menentukan warna khusus; ruling — merah konvensional sebagai
  aksen terarah §9.1, kontras AA di atas putih. Toggle switch memakai
  `ink` (monokrom, sesuai Clean & Elegant).
- **Demo Storybook-lite** di `src/app/[lang]/dev/ui/` (server page +
  client `ui-demo.tsx`): merender semua komponen; contoh dialog memakai
  **wording persis PRD §6.3**. **Guard production**: `NODE_ENV !==
  "development"` → `notFound()` — terverifikasi: dev 200, **production
  (`next start`)404** di `/en/dev/ui` & `/id/dev/ui`, halaman normal
  tetap 200/307. Jadi tidak menambah halaman produk (PRD §4).
- **Verifikasi nyata:**
  - Dev: `/en/dev/ui` & `/id/dev/ui` **200**; HTML berisi 12 tombol,
    2 input (termasuk `role="switch"` + `checked`), select, 5 badge,
    `<dialog aria-labelledby/…describedby>` tertutup di DOM, label
    `for=` terpasang, `aria-describedby`/`aria-required` terhubung,
    `role="alert"` (error), wording §6.3 utuh.
  - `lint`, `typecheck`, `format:check`, `build` **hijau** (build:
    `/en` `/id` static; `/…/dev/ui` static-404).
- **Catatan jujur — keyboard:** verifikasi keyboard dilakukan
  **strukural + spesifikasi**, bukan simulasi tombol otomatis (tidak ada
  browser headless/test runner di project; menambah Playwright/puppeteer
  = tooling di luar daftar teknologi PRD, tidak dipaksakan di task ini):
  semua kontrol adalah elemen native focusable (`button`/`input`/
  `select`) → Tab mengikuti urutan DOM; Space men-toggle checkbox
  `role="switch"`; modal memakai `<dialog>.showModal()` yang dijamin
  spesifikasi HTML men-trap fokus, menghormati Escape, dan mengembalikan
  fokus ke pemicu. Bila nanti ada task E2E, jalur ini siap diuji
  langsung.
