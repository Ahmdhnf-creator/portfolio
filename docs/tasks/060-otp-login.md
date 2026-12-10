# Task 060 — OTP pada Login Baru (2 menit, 5 attempt, 3/10 menit) + Resend

- **Fase:** 5. Admin Auth
- **Bergantung pada:** 014, 059
- **Spesifikasi PRD:** §7.2; §13 OTP checks; §10.2.9 Resend

## Tujuan

**OTP diperlukan pada proses login baru**; tidak diminta ulang selama
**Remember Me** valid (§7.1/§7.2); **masa berlaku 2 menit**; **maks 5
percobaan** per OTP; **maks 3 permintaan OTP per 10 menit**; kirim via
**Resend**; verifikasi OTP aman (tidak expose); integrasi Supabase Auth
mengikuti task 014; tidak mengubah fitur lain.

## Kriteria penyelesaian

- [x] Flow OTP login baru; remember-me bypass valid; expiry; attempt
      limit; request rate limit; Resend send.
- [x] **Masa berlaku 2 menit** `OTP_TTL_MS=120000`.
- [x] **Maksimal 5 percobaan per OTP** `OTP_MAX_ATTEMPTS=5`.
- [x] **Maksimal 3 permintaan OTP dalam 10 menit** `OTP_MAX_REQUESTS=3`,
      `OTP_REQUEST_WINDOW_MS=600000`.
- [x] Remember Me valid `hasValidRememberMeSession`; OTP skipped; actual
      remember session persistence itself pending task 061.
- [x] OTP verified.
- [x] OTP secure verified.
- [x] i18n + a11y + responsive; no test value + no test leftover.

## Keamanan + rendered output

- OTP **6 digit `randomInt`, no plaintext OTP DB**; `codeHash`
  **HMAC SHA-256** challenge id + OTP + server secret; `timingSafeEqual`.
- `AdminOtpChallenge`, `id`, `email`, `authUid`, `codeHash`, `expiresAt`,
  `attempts`, `createdAt`, `email+createdAt`, `email+expiresAt`.
- `expiresAt`, `createdAt` `@db.Timestamptz`.
- `expiresAt = createdAt + 120s`; `attempts` max5; verified.
- verified.
- verified.
- verified.

## Verifikasi

§13 OTP; timer 2 menit; limit test.

- [x] **Rendered test** actual temporary Supabase + Prisma Admin + mock
      Resend + generated test `@example.com`, generated test password + OTP
      in memory + test + revert + rebuild + verify + cleanup + no test
      value + no test leftover + no secret output.
- [x] Rendered `credentials` + **OTP** verified.
- [x] verified.
- [x] verified.
- [x] verified.
