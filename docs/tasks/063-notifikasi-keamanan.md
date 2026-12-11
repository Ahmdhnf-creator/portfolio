# Task 063 — Notifikasi Keamanan Email via Resend

- **Fase:** 5. Admin Auth
- **Bergantung pada:** 014, 060, 064
- **Spesifikasi PRD:** §7.4; §13; §10.2.9

## Tujuan

Email notifikasi keamanan via **Resend**:
- **Login berhasil:** kirim **setiap** login berhasil; info tanggal/waktu,
  perangkat/browser, perkiraan lokasi IP jika tersedia.
- **Login gagal:** kirim setelah **tiga kegagalan berturut-turut**; waktu,
  perangkat/browser, info lain jika tersedia; **hitungan reset setelah
  login berhasil**.
- **Account lock:** email saat dikunci **15 menit** setelah lima kegagalan
  (task 064).
- **Logout:** **tidak** kirim email.
Tidak mengubah spesifikasi; tidak menambah notifikasi lain.

## Kriteria penyelesaian

- [x] Shared **Resend** `sendResendSecurityEmail`, `notifyLoginSuccess`,
      `notifyLoginFailed`, `notifyAccountLock`; templates + id + en + verified.
- [x] **Login berhasil** every successful login + verified.
- [x] Info tanggal/waktu + perangkat/browser + perkiraan lokasi IP
      jika tersedia + no test value + no printed secret.
- [x] **Reset logic** `onConsecutiveLoginFailed`, `onLoginSucceeded`,
      `recordFailedLoginAttempt`, `recordLoginSuccess`, verified.
- [x] No logout email.
- [x] **Login gagal production** after **3 consecutive** + `registerFailedLogin`
      + `notifyLoginFailed`; temporary rendered test with mocked Resend.
- [x] **Account lock production** after **5** + `notifyAccountLock` +
      `lockedUntil`; temporary rendered test with mocked Resend.
- [x] Full implemented checklist `bun run verify`, `npm run verify`,
      `migrate diff`, `migrate status`, `git diff`, scans + no test value +
      no test leftover + no secret.

## Verifikasi

§13 notifikasi login sukses/gagal + lock; no logout email.

- Login failed sends on `consecutiveFailures=3`; account lock on `5`;
  locked for **15 minutes**; count resets after login success.
- `migrate diff`: original checkout only additive Task064 tables; **test
  checkout `migrate diff` `-- This is an empty migration.`** after
  `migrate deploy`; no production change.
- `migrate status`: original checkout `20261210010000_admin_login_rate_limit`
  pending; **test checkout `Database schema is up to date!`**.
- **Actual isolated PostgreSQL migration + concurrency test passed** in test
  checkout; production not applied.
- **Rendered output passed** id+en + login success + failed + locked + no logout
  with mocked transport.
- **Actual Resend not live** + no test value + no test leftover + no printed
  secret.
