# Task 032 — Setup Vercel + Env + Build + Smoke Deploy

- **Fase:** 1. Scaffold
- **Bergantung pada:** 021, 022, 023, 024
- **Spesifikasi PRD:** §10.1 Vercel; §10.3.2; §10.4; §14 hosting diputuskan
- **Status:** **PARTIAL — local verified; Vercel preview + env + production
  migration BLOCKED pada akses/credential + baseline migration; jangan
  anggap task 032 selesai.** Tidak ada perubahan production code baru;
  verifikasi + dokumentasi. Catatan di-commit honest, checklist yang
  butuh layanan eksternal belum di-check.

## Tujuan

Menghubungkan project ke **Vercel**, mengatur env (§10.4) di Vercel,
memastikan `npm run build` + Prisma generate + `migrate deploy` kompatibel
serverless, smoke deploy (tanpa domain final; domain diset task 102),
built-in logging aktif (§11).

## Kriteria penyelesaian

- [ ] Build + deploy preview sukses; env terisi (tidak ada secret di repo).
- [ ] Prisma kompatibel Vercel; migrasi prod via `migrate deploy`.
- [x] Smoke test halaman dasar. *(local production + user `next dev`;
      verified available routes +404; **not Vercel preview**; detail)*

## Verifikasi

Preview URL live; build log bersih. **Local verify hijau; Vercel
preview URL + Vercel build log belum dapat diverifikasi.**

## Keputusan & temuan (task 032)

### Sudah diverifikasi lokal (tidak mengaku live preview)

1. **`npm run verify`, exit `0`:** `lint` + `format:check` + `typecheck`
   + `build`; local build log tidak menampilkan warning/error; no test
   value injected; `.env*` untouched; no secret staged. 
2. **Build + Prisma generate kompatibel proyek:** Prisma **7.10.1**;
   `prisma/schema.prisma` valid; `npx prisma generate` menghasilkan
   `src/generated/prisma`; `postinstall` sudah menjalankan
   `prisma generate`. No `binaryTargets`, custom Prisma extension,
   separate Vercel config, or new dependency added. Prisma generate
   membuat client query compiler; no query-engine runtime download
   shown.
3. **Prisma + Vercel arsitektur (source check):** `src/lib/db.ts`
   `PrismaClient` + **`@prisma/adapter-pg` (`PrismaPg`)**; runtime
   `DATABASE_URL` **pooled**; `prisma7.config.ts` CLI `datasource.url`
   `DIRECT_URL` **direct**; `migrations.path=prisma/migrations`;
   generated output `../src/generated/prisma`; `import "server-only"`;
   singleton per proses; no Prisma internal Supabase Auth tables. 
   - **Pooled Supabase + direct** `DIRECT_URL` for migrate; `DATABASE_URL`
     `PrismaPg`; Prisma Migrate `DIRECT_URL`, runtime `DATABASE_URL`.
   - Vercel serverless Prisma 7 `@prisma/adapter-pg` + generated client
     is compatible project-wise, **but actual Vercel runtime + serverless
     deployment not run.**
4. **Prisma connection read-only + migration status:** `.env.local`
   presence checks only (values never printed): `DATABASE_URL`, 
   `DIRECT_URL`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`,
   `SUPABASE_SERVICE_ROLE_KEY` **set**; `RESEND_API_KEY` **EMPTY**;
   no `[...]` printed. `SELECT 1` via read-only query → ok. 
   `npx prisma migrate status` (read-only) → **schema valid; `No
   migration found in prisma/migrations`; `Database schema is up to
   date!`.** **No `migrate deploy`, no `migrate reset`, no `db push
   --force-reset`, no seed, no schema/data change.** 
   - **Baseline not ready:** `prisma/migrations` **tidak ada**. Task
     024 baseline migration **ditunda**; **migration models ditunda
     tasks 034–036**; jadi belum ada pending migration untuk
     `migrate deploy`. Can't verify production migration.
   - Production migration recommended command (not run): from release
     step/CI/local secure runner `npx prisma migrate deploy` with
     **`DIRECT_URL` = production direct PostgreSQL** + `DATABASE_URL`
     runtime production pooled + correct `schema.prisma` + reviewed
     committed `prisma/migrations`; `migrate deploy` only applies
     committed migrations; **not `migrate reset` / `db push
     --force-reset`**; production migration requires owner approval +
     backup + safe DB + ordered release. AI-safety repo only prohibits
     dangerous reset/force-reset absent explicit consent; production
     `migrate deploy` not done. 
5. **Smoke test lokal production** (fresh `npx next start -p 3001`, after
   clean `npm run build`; my instance stopped; **user `next dev` port
   3000 not killed**): 
   - `/` → **307** locale redirect; `/en` **200**; `/id` **200**;
     `/en/xx` **404**; `/id/xx` **404**; `/favicon.ico` **200**. 
     **6/6 passed** production instance. 
   - Separate smoke on existing user server: **8/8** incl `/en`, `/id`,
     `/`, `/en/xx`, `/id/xx`, `/favicon.ico`. 
   - Pages checked = pages actually in repo: Home id/en + 404. **About/
     Works/Contact pages pending tasks 049–051; Contact section 048;
     Home sections 043–048; not claimed.** 
   - **Skipped `/en/dev/ui`,** which is dev-only + production404;
     `/_not-found` is global-not-found. `GET /` returns307, not a
     rendered homepage. 
6. **Secret hygiene:** `.gitignore` `.env*`; **only tracked `.env.example`
   (no values)**; `.env` / `.env.local` not tracked; no `.env*` change;
   no secret in `git diff`, no secret in repo docs; `.env.example`
   core names `DATABASE_URL`, `DIRECT_URL`, `SUPABASE_URL`,
   `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`
   empty. Scan excludes/handles known docs + skills placeholder examples
   (`user:password`, `[...]`, `postgresql://...`, etc.); those aren't
   real secrets. **No secret printed in logs/response/commit.** No
   credential invented.

### Environment variables checklist (names only; no values)

Required per PRD §10.4 + current implementation:
- `DATABASE_URL` — Supabase PostgreSQL **pooled** runtime (PrismaPg).
- `DIRECT_URL` — Supabase PostgreSQL **direct** migration (Prisma
  Migrate); production direct URL for `migrate deploy`. 
- `SUPABASE_URL` — Supabase project URL (Auth + Storage; server-side
  tasks that need it). 
- `SUPABASE_ANON_KEY` — Supabase anon public/auth key (name per PRD;
  set in Vercel; actual usage by Supabase Auth/Storage tasks later). 
- `SUPABASE_SERVICE_ROLE_KEY` — server-only Supabase service role; set
  only if tasks require; **never `NEXT_PUBLIC_`, never client, never
  committed.** 
- `RESEND_API_KEY` — Resend API key for email (OTP/reset/notifications
  later); **local `.env.local` EMPTY; production value pending pemilik;
  PRD §14 kontak/pending doesn't invent.** 
- `SITE_URL` *(task 031, not PRD §10.4 baseline but current
  implementation)* — canonical production URL for `metadataBase` +
  canonical + share URLs; set at BUILD time (and runtime if needed); if
  unset Vercel fallback `VERCEL_PROJECT_PRODUCTION_URL` / `VERCEL_URL`
  can fill `metadataBase`; `SITE_URL` takes precedence. **URL produksi
  final pending pemilik + task 102; not invented.** 
- Auto Vercel (no secret user value needed if `SITE_URL` unset):
  `VERCEL_PROJECT_PRODUCTION_URL`, `VERCEL_URL`; platform `VERCEL`. 
- `NODE_ENV=production`, `PORT` etc. platform; no extra env invented. 
**Secrets only env, never repo.** `.env.example` names only. Scope on
Vercel: **Production + Preview** as appropriate; Production secrets
never `NEXT_PUBLIC_`; preview uses non-production test data. 

### Blocked — exactly what it would need

1. **Vercel account access:** `npx vercel whoami` → **Logged out.**
   Need pemilik run `npx vercel login` + grant/scope access **OR**
   provide a safe scoped `VERCEL_TOKEN`, `VERCEL_ORG_ID`,
   `VERCEL_PROJECT_ID`, `VERCEL_TEAM_ID` if used; **CLI does not accept
   those as printed instructions unless configured by pemilik.** No
   token created or asked in chat; no secret value in repo. 
2. **Project linking:** `npx vercel link` + choose **team + project +
   scope + new/existing project** + production domain choice; OR
   `npx vercel deploy --temporary` **only if pemilik explicitly chooses**
   temporary claimable preview after confirming no `.env*` upload +
   no production effects. **Not run.** Git remote exists
   (`origin`, GitHub repo) but Vercel `.vercel/project.json` absent;
   remote alone doesn't link Vercel. 
3. **Env fill on Vercel + verify:** values for all required names above
   for **Production + Preview**; at minimum `DATABASE_URL`, `DIRECT_URL`
   / test DB `DIRECT_URL`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`,
   `SUPABASE_SERVICE_ROLE_KEY` as needed, `RESEND_API_KEY`,
   `SITE_URL`, any other actual feature env as added; keep secrets out
   of shell logs + repo + responses. Verify `npx vercel env ls`, not
   print `npx vercel env pull` secrets. 
4. **Real Vercel preview deploy + logs + smoke:** `npx vercel deploy`
   (preview) after env + link + build + migration ordering; verify
   **Preview URL live**, **Vercel build log clean**, **build log Prisma
   generate**, runtime `SELECT`/smoke only against non-production test
   DB, smoke `/`, `/en`, `/id`, `/en/xx`, `/id/xx`, Home + available
   pages + assets; inspect **Vercel built-in logging** runtime logs; no
   analytics/monitoring additions. No domain final (**task 102**). 
5. **Production migration readiness + `migrate deploy`:** committed
   baseline + model migrations (**tasks 024 deferred → 034+**);
   `npx prisma migrate diff`/review + backup + safe production
   `DIRECT_URL`; run `npx prisma migrate deploy` **with explicit owner
   approval for target DB + safe release**, then read-only
   `npx prisma migrate status`, deploy app, smoke. **No migration
   executed here; no DB mutation.** 
6. **External resources not verified:** Vercel CLI version can
   download CLI but **can't reach/login/create Vercel**; Supabase
   DB reads only local `.env.local`, not Vercel env; production
   Supabase `RESEND_API_KEY`, production domain, owner share image etc.
   not supplied; Vercel runtime region + serverless quotas + cold starts
   + network + Prisma prod `DIRECT_URL` session pooler choice + 
   Supabase pooler `DATABASE_URL` + prod migration baseline not
   verified. 

### Bun note (pengguna memakai Bun; Windows `bun run`, `bunx`; project checks hijau)

- `npx vercel …` → **`bunx vercel …`**; `npx prisma …` → **`bunx
  prisma …`**; `npm run verify` → **`bun run verify`**; `npm run build`
  → **`bun run build`**; `npm run dev` → **`bun run dev`**. 
- **Bun Windows verified** `bunx vercel --version`, `bunx --bun prisma
  --version`, `bunx vercel whoami`, `bun run verify`. **Bunx Vercel
  still `Logged out`; CLI itself suggests `vercel login` + `vercel
  deploy --temporary`.** 
- **Lockfile hijau:** project currently has `package-lock.json`, **no
  `bun.lock`**; `bunx`/`bun run` didn't create one. Because **no new
  dependency** in task 033 (or this note), don't `bun install`, don't
  delete `package-lock`, don't convert lockfile. If pemilik wants
  Bun-only install in a future clean checkout, verify a full `bun
  install` + `bun run verify`, review `bun.lock`, then deliberately
  remove `package-lock` + reinstall node_modules; **not done here.** 
- Bun runs project scripts; inner runner in `scripts/verify.mjs`
  auto-detects Bun. **Latest `bun run verify` hijau + test + Prisma +
  build; warnings scan clean.** 

### Next owner action (shortest path; Bun equivalents)

```bash
bunx vercel login
bunx vercel link            # team + project + scope
for name in DATABASE_URL DIRECT_URL SUPABASE_URL SUPABASE_ANON_KEY \
            SUPABASE_SERVICE_ROLE_KEY RESEND_API_KEY SITE_URL; do
  bunx vercel env add "$name" production
  bunx vercel env add "$name" preview
done
bun run verify
bunx vercel deploy          # preview; inspect build + runtime logs + smoke
```
Only after reviewed committed migrations + backup + owner approval +
production `DIRECT_URL`: `bunx --bun prisma migrate deploy`, `bunx --bun prisma
migrate status`, redeploy + smoke. **Do not run reset / `db push
--force-reset`.**

### Next owner action (original npm equivalents)

```bash
npx vercel login
npx vercel link            # team + project + scope
# set required env names (values NOT in repo):
for name in DATABASE_URL DIRECT_URL SUPABASE_URL SUPABASE_ANON_KEY \
            SUPABASE_SERVICE_ROLE_KEY RESEND_API_KEY SITE_URL; do
  npx vercel env add "$name" production
  npx vercel env add "$name" preview
done
npm run verify
npx vercel deploy          # preview; inspect build log + runtime logs
```
Only after baseline/model migrations + reviewed committed
`prisma/migrations` + owner approval + safe backup + **production
`DIRECT_URL`,** run `npx prisma migrate deploy`. **Do not run reset /
`db push --force-reset`.**

### TDD + verification note

No production code change in task 032 → no new test file committed.
RED would be `vercel whoami` **Logged out**, no `.vercel`, no Vercel
preview URL, no production `migrate deploy`, no baseline
`prisma/migrations`; GREEN claimed **only** for local verify + Prisma
read-only checks + local production smoke + secret scan, **not** for
Vercel preview + production migration. Tests scratch outside repo;
no test value; no secret. 
