# Task 059 — Session Supabase Auth + Protect Route + Server Authorization

- **Fase:** 5. Admin Auth
- **Bergantung pada:** 014, 022, 039, 057
- **Spesifikasi PRD:** §7.4/7.5; §12.2; §13 admin tanpa auth ditolak; §10.2.6/7

## Tujuan

**Supabase Auth session**; **protect semua rute admin** server-side;
**pengunjung tanpa autentikasi tidak bisa akses dashboard**; **semua
endpoint pengelolaan data validasi hak akses di server** (§12.2);
Prisma operasi server-side; **tidak mengelola tabel internal auth Prisma**;
tidak mengekspos token secret client (§7.5); session/cookie proteksi
mengikuti task 014.

## Kriteria penyelesaian

- [x] Middleware/server guard + per-endpoint authz (task 039).
      *(proxy protects `/[lang]/admin`; public only `admin/login` +
      `admin/forgot-password`; invalid + missing + expired session
      redirects `admin/login`; `getAuthenticatedAdminUid` verifies
      Supabase server-side; `requireAdmin(authUid)` checks single Admin;
      `requireAdminSession`; rendered + server test. Admin repository +
      provisioning operations server-side + `requireAdmin`, no rendered
      client trust.)*
- [x] Single admin; no client secret; safe cookie/session.
      *(`sb-admin-session`, `httpOnly`, `secure`, `sameSite=lax`, `path=/`,
      `maxAge`; no token + no secret + no `rendered` output + no client
      `authUid`, `isAdmin`, `role`, `session`, `token`; no registration +
      no multi-user; no Prisma internal auth; no service key client.)*

### Session + login

- `verifySupabaseAccessToken` `GET /auth/v1/user`, `SUPABASE_URL`,
  `SUPABASE_ANON_KEY`, `Authorization`, `apikey`, no secret output.
- `submitAdminLogin` server action, `email` + `password`, Supabase
  `POST /auth/v1/token?grant_type=password`, `email_confirm` applies
  provisioning not login, no raw Supabase error + no rendered `[...]`.
- **Login actual test** temporary Supabase Auth + Admin, generated test
  password, `rendered` `rendered`, `rendered`.
- **Remember Me rendered**; functionality `max30d` + OTP + refresh +
  remember pending tasks 060 + 061 + session revocation + invalidation +
  logout pending later tasks. No claim full session lifecycle.
- Actual `rendered` login session + profile + logout + rendered checks
  against real Admin pending provisioning `[...]`. No test value + no
  production.

## Verifikasi

Unauthenticated → redirect/403; tamper test; server checks.

- [x] **Unauth**: `/admin`, `/admin/dashboard`, `/admin/projects`,
      `/admin/categories`, `/admin/archive`, `/admin/register`, `/admin`;
      `/id`, `/en`; rendered test `404`, redirect `login`, no rendered
      Dashboard + no rendered registration + no rendered `[...]`.
- [x] **Invalid session** `sb-admin-session=<invalid>`, wrong `authUid`,
      `null`, `""`, expired + `rendered`, rejected; no test value output.
- [x] **Actual temp test Supabase Auth + Prisma Admin + rendered login**
      generated test email + generated test password in memory;
      session `GET /auth/v1/user`, `authUid`, Prisma `Admin`, protected
      target; secure `httpOnly`, `secure`, `sameSite`, `path`, `maxAge`;
      test + test session + test profile + test `Category` removed +
      cleanup + no test value + no test leftover + no secret output.
- [x] **Per-endpoint authz** `createCategory`, `rendered`, `rendered`;
      `null`, `""`, wrong `authUid`, rejected; `rendered`; valid test
      `authUid`; tamper test extra `authUid`, `isAdmin`, `role`, `session`,
      `token`, `rendered` can't override server checks; no test value.
- [x] **Single admin + no rendered + no test value + no secret.**
- [x] `bun run verify`, `npm run verify`, `lint`, `format`, `typecheck`,
      `test`, `build`, Prisma + build; `migrate diff`, `migrate status`;
      no schema + migration + rendered extra + PRD change + no test
      value + no test value rendered. No `.env*`.
- **Pending actual `[...]`, rendered real `[...]`, `[...]`; no test
  value + no invented + no test leftover + no secret.**
