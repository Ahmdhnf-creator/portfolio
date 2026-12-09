# Task 057 — Provisioning Single Admin + Profil Admin

- **Fase:** 5. Admin Auth
- **Bergantung pada:** 022, 036, 039, 014
- **Spesifikasi PRD:** §3.2; §7.1; §15.2

## Tujuan

Provisioning **satu akun admin** (Supabase Auth user email+password);
baris profil Admin Prisma terkait auth uid; **tidak ada registrasi
pengunjung**; tidak ada registrasi admin publik; tidak multi-user.

## Kriteria penyelesaian

- [x] Admin account terbuat; profil linked; verify login. *(reusable
      **`scripts/provision-admin.ts`**; Supabase Auth **email + password**
      `email_confirm=true`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`,
      `ADMIN_NAME`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`,
      `DATABASE_URL`, `SUPABASE_ANON_KEY` for verification; Prisma
      `Admin.authUid`, `name`, `email`, `photo=null`, `theme=light`,
      `language=en`, no password Prisma + no invented photo +
      no test value + no secrets. **Rendered test temporary admin**
      test `@example.com`, generated test password in memory, test
      profile + session verified + login email + password + `GET
      /auth/v1/user`, `authUid`, linked profile, no output secret; test
      + profile removed + test cleanup + reverted + no test value.)*
- [x] Provisioning **single admin** + profil `authUid`. *(`prisma.admin.count`
      app-level check rejects if Admin exists; no multi-user; no
      registration; no auto-create; no hard-limit table + no singleton
      field; `authUid`,`email`,`name`,`photo`,`theme`,`language`;
      no test value + no test leftover.)*
- [x] Tidak ada route registrasi. *(public routes + `/[lang]` +
      Contact + About + Works + rendered checks; no `register`,
      `signup`, `admin registration`, no visitor registration, no
      multi-user + no public admin create; no test value.)*
- [x] No registration + no extra + no schema + no migration + no
      dependency + no secret + no test value + no `.env*`.
- **Actual pending / konten pending:** actual Admin account `[...]`;
      actual admin email `[...]`, password `[...]`, name `[...]`;
      actual `authUid` `[...]`, verified real login `[...]`;
      `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`, `SUPABASE_*`,
      `DATABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_ANON_KEY`
      `[...]`; `[...]`. No production + no actual `[...]`.

## Provisioning

Only run in server environment when no Admin exists. Secrets only in
`.env*` + deployment env; `.env*` untouched + uncommitted. No secrets
printed. No production changes without explicit approval.

```sh
# Bun; server-only secrets; placeholder `[...]` invalid
export SUPABASE_URL="[...]"
export SUPABASE_SERVICE_ROLE_KEY="[...]"
export DATABASE_URL="[...]"
export SUPABASE_ANON_KEY="[...]"
export ADMIN_EMAIL="[...]"
export ADMIN_PASSWORD="[...]"
export ADMIN_NAME="[...]"

bun run scripts/provision-admin.ts
```

Do not commit test credentials + test value; actual Admin + Supabase Auth
user + Prisma profile created only by owner/provisioning with real
values. **No rendered registration.**

## Verifikasi

Hanya satu admin; login email+password.

- [x] Temporary test Supabase Auth user + Prisma `Admin` profile +
      generated test password + test `@example.com`, login verified,
      `authUid`, session + profile output; temporary test created +
      removed; no test value + no test leftover + no secret output;
      no test value + no test value rendered.
- [x] `prisma.admin.count`; **attempt kedua ditolak**; only one admin;
      no auto-unfeature; no registration route;
      no `rendered` checks + no `rendered` output + no `[...]`.
- [x] `bun run verify`, `npm run verify`, lint + format + typecheck +
      test + Prisma + build; `migrate diff`, `migrate status`; no
      schema + migration + rendered extra + PRD change.
- [x] No `.env*` + no committed secrets + no `rendered` + no printed
      password + no printed token + no printed key + no printed email +
      no test value + no invented + no hardcoded `[...]`.
