# Task 036 — Prisma Model Admin Profile + Preferensi (tema/bahasa) + Relasi Auth UID

- **Fase:** 2. Skema Database Prisma
- **Bergantung pada:** 014, 016, 024
- **Spesifikasi PRD:** §3.2; §6.1; §6.8; §8; §10.2.6/7; §15.2

## Tujuan

Model **Admin** (profil app) terpisah dari tabel internal Supabase Auth:
relasi ke auth uid; **nama**, **email**, **foto profil**, **preferensi
tema** (light/dark tersimpan), **preferensi bahasa** (id/en tersimpan);
satu akun admin (§15.2); Prisma **tidak** mengelola tabel internal auth (§10.2.7).

## Persyaratan & aturan dari PRD

- Profil admin: ubah nama/email/foto/password — password ditangani
  Supabase Auth, bukan disimpan Prisma; tidak menyimpan password.
- Email baru verifikasi; perubahan email/password bisa akhiri sesi lain (§6.8).
- Tidak multi-user.

## Kriteria penyelesaian

- [x] Model + field + constraint; migration; tidak ada kolom password.
- [x] Relasi uid auth; boundary Prisma vs Supabase Auth jelas (task 014).

## Verifikasi

Profil + preferensi persist; tidak ada tabel auth internal disentuh Prisma.

## Keputusan & temuan (task 036)

- **Actual task scope checked:** `docs/tasks/036-prisma-model-admin.
  md` + README + task016 + **036 is Admin only**. An earlier checkpoint
  offered “Admin + Device” but repo task doesn't; my first follow-up
  corrected. **No Device invented.**
  - Task014 requires app-Prisma `Device`, but no separate Device schema
    checklist exists in numbered tasks; fields include device name,
    browser, OS, IP, approximate location if available, last login,
    active + session id + Admin relation; actual session/device
    migration cannot be added faithfully without separate contract.
    **Related auth session + Device management checks followup tasks
    059–073**, not extra scope task036.
  - Stale `prisma/schema.prisma` comment `036 (Admin/Device)` corrected
    to `036 (Admin)`.
- **`prisma/schema.prisma`.**
  ```prisma
  enum AdminTheme { light dark }
  enum AdminLanguage { id en }

  model Admin {
    id String @id @default(cuid())
    authUid String @unique
    name String
    email String @unique
    photo String?
    theme AdminTheme @default(light)
    language AdminLanguage @default(en)
  }
  ```
- **Field match:** `Admin`, `authUid`, `name`, `email`, `photo`,
  `theme`, `language`, `AdminTheme`, `AdminLanguage`, `id`.
  - `authUid` stores **Supabase Auth UID** + separate app profil;
    `@unique`; **no Prisma relation/FK to `auth.users`, no Supabase
    auth table create/alter/read-write**; no session token, OTP,
    password hash, password field, password storage, email verification
    field.
  - `name`, `email`, `photo` profile; `photo` optional URL/path (no
    fake asset); email `@unique`; **no password**.
  - `theme` `light`/`dark` persisted, default `light`. **PRD + admin
    dashboard `Light/Dark`,** Prisma member lowercase.
  - `language` `id`/`en` persisted, default `en`; PRD initial English
    + browser rules + manual saved preference task025; **dashboard saved
    language id + en §6.1 §8**; no extra language.
  - `createdAt`/`updatedAt` **not added** because task doesn't ask; no
    extra profile fields.
- **Single admin.** No multi-user; **not hard-limit table to one row
  without extra singleton field**; app-level singleton check followup
  auth/admin tasks. `authUid` + `email` DB uniqueness + app unique
  profile; no admin registration feature.
- **Supabase Auth boundary task014 + PRD:** Supabase Auth session/OTP/
  reset/remember/login/logout + revoke + password + email verify; app
  Prisma only profile + prefs + Device if separate contract; **no
  parallel auth; no token/credential leaks; password change not in
  schema; no internal auth tables.** Email verification semantics +
  session ending tasks 071/072 + Supabase Auth; `email` Prisma update
  itself not claimed Supabase verified.
- **Constraints + indexes + migration** `prisma/migrations/
  20261208220429_admin/migration.sql`. `PRIMARY KEY id`; `UNIQUE
  authUid`; `UNIQUE email`; `NOT NULL`; PostgreSQL enums; FK none to
  auth. No extra check constraints. `migrate dev --name admin`.
- **Safety:** read-only inventory `Admin` absent; no app test data;
  `_prisma_migrations`, Category/SubCategory/Project known; no pending;
  `auth` + `storage` table counts before; no test DB production claim.
  No `migrate reset`, no `db push`, no `--force-reset`, no `migrate
  reset`, no `migrate deploy`, no seed.
- **Tests:** generated client regenerate; **CRUD create/find/update/
  delete**; `findUnique` `authUid`,`email`; name + email + photo +
  profile update; `theme=dark`; `language=id`; defaults `light`,`en`;
  `photo=null`; PostgreSQL `AdminTheme`,`AdminLanguage`; unique
  `authUid`,`email` duplicates `P2002`; no password; test uses
  `@example.invalid`, no email; no real Supabase user; no photo asset;
  test data cleanup; no test036 leftovers; `auth`,`storage` intact;
  no test value committed.
- **Final** `prisma format`, `validate`, `generate`, `migrate status`,
  `migrate diff`, full `npm run verify` + `bun run verify`, typecheck,
  test, build, secret scan, `git diff --check`.
- **No** password, session, registration, admin CRUD service, rendered
  admin, Supabase Auth integration, email, device, storage, seed, or
  app check Featured etc.
