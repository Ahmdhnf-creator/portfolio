# Task 033 — Script Verifikasi (lint + typecheck + test + build + prisma validate)

- **Fase:** 1. Scaffold
- **Bergantung pada:** 020, 023, 024
- **Spesifikasi PRD:** §12.9; task 020

## Tujuan

Satu perintah verifikasi (mis. `npm run verify`; pengguna project memakai
**Bun** → `bun run verify`): lint + typecheck + test + build +
`prisma validate` + `prisma generate`; test runner siap
(unit/integration) untuk task testing nanti; CI-ready.

## Kriteria penyelesaian

- [x] `npm run verify` + `bun run verify` hijau baseline.
- [x] Tidak ada shortcut (test tidak menonaktifkan assertion).

## Verifikasi

`npm run verify` + `bun run verify` exit 0.

## Keputusan & temuan (task 033)

- **Sebelumnya (RED):** `bun run verify` hijau hanya lint + format +
  typecheck + build, exit 0 tapi **test + Prisma validate/generate
  tidak berjalan**; inner `npm run` di rewrite Bun `bun run`. 
  `bun test` **No tests found!** 
  Package `verify` original: `npm run lint && npm run format:check &&
  npm run typecheck && npm run build`; no `test` script; no Prisma
  scripts in verify. 
- **`package.json`.** 
  - `"verify": "node scripts/verify.mjs"`
  - `"test": "bun test"` (test runner **Bun built-in**; **no new
    dependency**; package-lock unchanged; no Playwright/Vitest/Storybook
    or other PRD-external tooling). 
  - Original scripts preserved; no tests disabled; no assertions
    removed; no verification shortcuts. 
- **`scripts/verify.mjs`.** Sequential, stops on first failure, returns
  nonzero; prints section + failure. Order:
  1. `lint`
  2. `format:check`
  3. `typecheck`
  4. **`test` = `bun test`** (`bun test` runs unit/integration
     `.test`/`.spec`; scratch tests outside repo not included; real
     code, no mocks for current pure test)
  5. **`prisma validate`** (Bun: `bunx --bun prisma validate`; npm/Node:
     `node_modules/prisma/build/index.js validate` + `process.execPath`,
     shell=false)
  6. **`prisma generate`** (Bun: `bunx --bun prisma generate`; npm/Node:
     `node_modules/prisma/build/index.js generate` + `process.execPath`,
     shell=false)
  7. `build`
  - **Package runner detection:** `process.versions.bun` OR
    `npm_config_user_agent` contains `bun/`. `bun run verify` uses Bun;
    `npm run verify` shell wrapper uses npm but **Bun test runner
    required**. No claim no-Bun test fallback. 
  - `bun run verify`, **`npm run verify`, `bun test`, verify format,
    typecheck, lint independently**. 
  - **Bun location:** user runs **`bun run verify` from Windows**, not
    WSL Linux `bun`; verified **Bun 1.4.0 Windows**. WSL Bun ini
    project node_modules win32 issue task 025 tidak relevan. No project
    toolchain change. 
  - **CI-ready:** shell=false; args array; no hardcoded user secrets;
    `.env` not read explicitly here except Prisma/Next existing config;
    no test value; `prisma generate` writes gitignored generated client;
    no network install fallback. 
- **Cross-platform spawning corrected (not shortcuts).** First
  implementation `shell:true` + args → **`DEP0190`** + injection
  concern; replaced `shell:false`. `.bin\prisma.cmd` + `shell` →
  Windows `EINVAL`; replaced **Prisma CLI JS** + `process.execPath`. 
  **Bun:** `runPrisma` uses **`bunx --bun prisma …`** (tested + verify
  `bunx --bun prisma version/validate`, `bun run verify`); Bun test
  `bun test`. 
  `node_modules/prisma/package.json` `bin.prisma =
  build/index.js`. 
  - **npm Windows** `.cmd` `EINVAL`; use `process.env.npm_execpath` +
    `process.execPath [npm_execpath, run, script]`. **Bun** direct
    `bun run`. 
  - **Fallback** `.cmd` exists only non-`npm_execpath`, but requires
    shell; tested main paths. (No claim untested exotic
    shell-less `.cmd`.) 
- **Real test `src/i18n/metadata.test.ts`.** Node built-in
  **`node:test` + `node:assert/strict`** (Bun test compatible; no new
  test types/dependency); tests actual `createPageMetadata` task 031. 
  Assertions intact. Covers:
  `title`, `description`, canonical `/id/about`, `hreflang id`, `en`,
  `x-default`, correct `/id` + `/en` paths + `x-default` en, OG
  `type/siteName/title/description/url/locale/alternate`, `twitter`,
  **no share image invented because `OG_IMAGE` `[...]`,** `og.images`
  + `twitter.images` omitted, `twitter.card=summary`. 
  **Typecheck** Next `OpenGraph` / `Twitter` union narrowed with `in`. 
  **TDD** observed RED `No tests found`, implemented test + verify,
  watched test run. Honestly corrected test type errors + spawning
  warnings; watched each green. 
- **Output checks:** `lint`, Prettier `format:check`, `tsc`, **Bun `1
  pass / 0 fail`**, Prisma schema valid + generated, Next build; no
  **`DEP0190`, no warnings printed by verify scans**, no failures;
  `format` run. 
- **Scope:** no SEO/content/i18n/copy change in task 033; no app
  feature added; no test disabling; no secret scan reset; no DB
  `migrate reset` / `db push --force-reset`; no `migrate deploy`; no
  Vercel attempted here. **Prisma migration baseline pending tasks
  024/034+ task 032 remains.** 
- **What can break:** Bun required for `test`; existing `package-lock`
  doesn't mean Bun lock; CI must `bun install` + cache Bun + run
  `bun run verify`, set DB env for `prisma migrate deploy` separately
  (release step) + `prisma generate`; `prisma validate` doesn't need DB
  but `prisma generate` doesn't; `migrate deploy` not part verify so DB
  migration remains explicit. Build needs env appropriate. 
