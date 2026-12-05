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

- [ ] Komponen + variant dasar; styling Tailwind sesuai §9.1
      (`#FFFFFF` bg, `#191919` teks utama, `#777777` sekunder, aksen multicolor terarah).
- [ ] ConfirmDialog kontrak (judul/pesan/tombol) siap pakai task delete/logout.
- [ ] Toast feedback siap (task 074).

## Verifikasi

Render demo/Storybook-lite atau usage di halaman; keyboard navigable.
