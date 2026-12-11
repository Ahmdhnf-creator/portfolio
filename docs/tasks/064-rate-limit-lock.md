# Task 064 — Rate Limiting + Lock 15 Menit + IP-Based + Reset Hitungan

- **Fase:** 5. Admin Auth
- **Bergantung pada:** 059, 060
- **Spesifikasi PRD:** §7.4 Account lock; §7.2 OTP limits; §7.5 rate limiting

## Tujuan

**Akun dikunci 15 menit setelah lima kegagalan login**; **pembatasan
percobaan berbasis IP** juga; admin notifikasi email (task 063); hitungan
gagal **reset setelah login berhasil**; OTP limits task 060; **rate
limiting** mengikuti praktik §7.5; tidak mengubah aturan; tidak mengekspos.

## Kriteria penyelesaian

- [x] **Lock 15 min** after **5 consecutive failed login attempts**;
      `ACCOUNT_LOCK_DURATION_MS=900000`; automatic unlock at `lockedUntil`;
      active lock is not extended.
- [x] **IP rate limit** fixed **5 per 15 minutes per normalized IP**;
      shared `unknown` key when IP unavailable; no IP output.
- [x] **Account rate limit** max **5 consecutive failed login attempts**;
      no test value + no test leftover + no secret.
- [x] Failed count + lock **reset after login success** `recordLoginSuccess`;
      expired lock starts consecutive count at **1** on next failure.
- [x] **Unlock** automatic when `lockedUntil` has passed.
- [x] Shared **Resend** trigger `notifyLoginFailed` at **3** +
      `notifyAccountLock` at **5** + `lockedUntil`; no logout email.
- [x] Additive `AdminLoginState`, `AdminLoginIpRateLimit`; atomic PostgreSQL
      updates; `recordFailedLoginAttempt`, `recordLoginSuccess`,
      `isAccountLocked`, `checkAndRecordIpRateLimit`.

## Verifikasi

§13 5 failures→15 min lock; IP-based limit; reset.

### Repo tests

- **Policy test** `admin-login-rate-limit-policy.test.ts`: **9 pass**;
  5th lock; 15m; 3rd notification; reset; expired + active lock;
  IP boundary + fixed window; key normalization.
- **Persistence test** `admin-login-rate-limit.test.ts`: **9 pass**;
  transaction transitions; lock + expired + reset; IP; mocked Prisma.
- **OTP challenge test** `admin-otp-challenge.test.ts`: **5 pass**;
  per-email advisory lock + recheck; max3 inside transaction;
  atomic attempts + delete + expiry recheck; mocked Prisma.
- **Server-action test** `actions.test.ts`: **3 pass**;
  infrastructure rejection `{ ok: false }`; Next.js `redirect` rethrow;
  `requestAdminLogin`, `verifyAdminOtp`.
- **Review fixes**: infrastructure rejection + `redirect` rethrow;
  per-OTP `FOR UPDATE` atomicity; per-email OTP request serialization;
  final OTP insert + cleanup. Reviewer reported no Critical; Important
  findings 1-3 implemented.
- **Temporary rendered server-action test**: **6 pass**;
  `requestAdminLogin`, `verifyAdminOtp`, Remember Me, 3rd/5th,
  active lock + IP + reset + `notifyLoginSuccess`; scratch removed.
- **Temporary rendered output test**: **18 expects pass**;
  `loginSuccess`, `loginFailed`, `accountLock`, id+en, rendered fields +
  `lockedUntil`, no logout; **mocked transport**; scratch removed.

### Full verification

- `bun run verify`, `npm run verify` **pass** in original + test checkout:
  lint + format + typecheck + test + Prisma + build + `✓ verify complete`.
- **Actual isolated PostgreSQL checkout** `portfolio-rendered-test`,
  project kosong + bukan production + RLS:
  - `migrate deploy`: **all 6 migration applied**, incl.
    `20261210010000_admin_login_rate_limit`.
  - `migrate diff`: **`-- This is an empty migration.`**
  - `migrate status`: **`Database schema is up to date!`**
  - **Concurrent per-OTP incorrect:** **1 removed + 4 not removed**;
    challenge absent.
  - **Concurrent OTP requests per email:** **3 created + 2 rejected**;
    total3; max3 per10m.
  - **Concurrent per-IP:** **5 allowed + 5 rejected**; attempts10;
    max5 per15m.
  - **Concurrent per-account:** ordered `[1,2,3,4,5]`; one failed-login
    at **3** + one account lock at **5**; `lockedUntil` +15m; no extension;
    expired lock + active lock + reset after login success + expired→1.
  - `DATABASE_URL`, `DIRECT_URL` `SELECT 1` pass.
  - generated test data `rendered-*` cleanup + scratch removal + no test
    leftover.
- **Original checkout `migrate diff`:** only additive `AdminLoginState` +
  `AdminLoginIpRateLimit` + unique index; **original `migrate status`
  pending** `20261210010000_admin_login_rate_limit`; **not applied
  production**; no production change + no test value + no printed secret.
- **No** `migrate reset`, `db push`, `migrate reset --force`,
  `db push --force-reset`, `db push --accept-data-loss`, `migrate dev`,
  force + data-loss; `migrate deploy` **test checkout only + persetujuan**.
- **Actual Resend not live.**
- Additive migration `20261210010000_admin_login_rate_limit`.
