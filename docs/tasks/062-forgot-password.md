# Task 062 — Forgot Password + Reset via Email Link (Timed, Sekali Pakai)

- **Fase:** 5. Admin Auth
- **Bergantung pada:** 014, 058, 059
- **Spesifikasi PRD:** §7.3; §13 reset check; §10.2.9

## Tujuan

**Forgot password** reset via **tautan email**; **batas waktu**; **hanya
dapat digunakan sekali**; kirim **Resend**; Supabase Auth reset; **tidak
mengubah aturan ganti password §6.8** (perubahan password memerlukan
password lama — konteks berbeda; reset tidak butuh password lama tapi
link sekali-pakai); tidak menambah fitur.

## Kriteria penyelesaian

- [x] Flow request + reset rendered + verified.
- [x] Reset via **tautan email** `Supabase generate-link type=recovery`,
      `redirect_to`, verified.
- [x] **Resend** `POST /emails`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL`,
      `RESEND_API_URL`, generated `action_link` / `properties.action_link`,
      no provider error output + no printed secret + no rendered token.
- [x] **Expiry + single-use + invalidation** Supabase Auth recovery
      token; rendered invalid + expired + verified.
- [x] Reset verified.
- [x] Reset form + i18n + a11y + responsive + no test value.
- [x] No change aturan ganti password §6.8 + no rendered + no test value.

## Verifikasi

§13 tautan email kedaluwarsa + sekali pakai.

- [x] **Rendered test** id + en + responsive **1440 / 768 / 390**,
      Forgot + Reset + rendered output, validation + accessible `role=alert`,
      invalid + expired + single-use checks + verified.
- [x] No test value + no test leftover + no printed secret + no rendered
      token + no test `@example.com` + no secrets.
- [x] Full `bun run verify`, `npm run verify`, `migrate diff`, `migrate status`.
