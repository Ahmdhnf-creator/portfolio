# Task 038 — Seed Data Kategori + Subkategori + (Opsional Konten Awal)

- **Fase:** 2. Skema Database Prisma
- **Bergantung pada:** 016, 034, 035
- **Spesifikasi PRD:** §5.3 contoh subkategori; §12.7

## Tujuan

`prisma/seed.ts`: empat kategori utama + **contoh subkategori awal PRD**
(§5.3) sebagai seed admin-managed; tidak mengunci; konten project tidak
diseed (tidak menambah data produk di luar PRD; data nyata diisi task 096).

## Kriteria penyelesaian

- [x] Seed repeatable; tidak menduplikasi.
- [x] Tidak menambah kategori di luar §5.3 tanpa keputusan.

## Verifikasi

`prisma db seed` sukses; filter public mencerminkan seed.

## Keputusan & temuan (task 038)

- **Actual scope checked:** `docs/tasks/038-seed-data.md`, README,
  task016, task034/035, PRD §5.3 + §12.7. Actual numbered checklist
  says **Category + SubCategory only** + `prisma/seed.ts`; title
  “(Opsional Konten Awal)” doesn't expand scope. **No project seeded;
  no admin seeded.** An earlier checkpoint said project + Admin; not
  followed.
- **`prisma/seed.ts`.** PrismaClient + `PrismaPg`, `DATABASE_URL`,
  env loading already handled by `prisma7.config.ts` (`dotenv`
  `.env.local`, `.env`); project generated client. No new dependency;
  no `tsx`.
- **`prisma7.config.ts`.** `migrations.seed = "bun prisma/seed.ts"`.
  User uses Bun; no `tsx`; `prisma db seed` runs Bun script; `Bun`
  on Windows path already verified; `migrate` uses `DIRECT_URL`, seed
  uses `DATABASE_URL`; no reset + no production assumption.
- **Seed source.** `SEED_CATEGORIES`, `satisfies`, no mutation API
  later. No hardcoded rendered categories; scaffold rendered pages not
  rendering DB anyway + task052 will read dynamic DB. No `[...]`.
- **Four kategori utama** exactly PRD + nothing else:
  1. Graphic Design
  2. UI/UX Design
  3. Web Development
  4. App Development
- **Contoh subkategori awal PRD** exactly §5.3, total **20**, no extras,
  no renames, no `[...]`, no invention; verify exact `name` + `categoryId`
  + no `subCategoryId`, no project relation.

  **Graphic Design** (8): Logo; Poster; Social Media; Lanyard; ID Card;
  Banner; Apparel; Packaging.
  **UI/UX Design** (5): Website Interface; Mobile App; Dashboard;
  Wireframe; Prototype.
  **Web Development** (4): Landing Page; Company Profile; Web
  Application; E-Commerce.
  **App Development** (3): Android; iOS; Cross-Platform.
- **Repeatable + no duplicates.** Additive only. `findFirst` matching
  **`Category.name`** then reuse `id`; `findFirst` matching
  **`SubCategory.name + categoryId`** then reuse; create only missing.
  No `delete`, no `deleteMany`, no `reset`, no `update`, no `upsert`,
  no `createMany`, no `skipDuplicates` reliance. No `@unique`
  constraint added. Existing matching rows reused + preserved; extra
  existing rows **not** removed + no duplicate deletion; no test reset.
  Same subcategory `name` under different `categoryId` allowed per
  schema but PRD lists correct parent. Run repeatedly no new rows.
- **First + second actual run** on verified empty + no pending + no
  duplicate DB: first `4 created + 0 reused`, `20 created + 0 reused`;
  second `0 created + 4 reused`, `0 created + 20 reused`; third after
  verification `0 created + 4 reused`, `0 created + 20 reused`.
- **Counts + exact verification** + rendered/filter separation.
  `Category=4`, `SubCategory=20`, `Project=0`, `Admin=0`; no
  `test038`, no `test034`, `test035`, `test036`, `test037`; no
  extra/duplicate; no test value. Every subcategory `categoryId`
  points correct seeded Category.
- **Filter public mencerminkan seed.** `Prisma` query verified on seeded
  **Graphic Design + Logo**: create temporary Published + Draft test
  project under it; `findMany where title test + status Published +
  categoryId + subCategoryId` returns only Published; Draft excluded;
  `featured` ordering already tested; test data removed; Project back
  to `0`. This is **query-level verification, not rendered public
  filter**, because no Works rendered/filter in repo; **rendered +
  admin sync + revalidate + full filter public checks tasks 042 + 051
  + 052**, not claimed.
- **Scope** no kategori outside §5.3, no additional admin feature, no
  project content (**task 096**), no actual project content, no
  thumbnail asset, no photo/CV, no invented project/profile/admin
  value, no schema change, no migration, no generated client committed,
  no rendered change, no revalidation. No `migrate reset`, no `db push
  --force-reset`, no `migrate reset`, no `migrate deploy`, no
  production `prisma db seed`, no `.env`, no secret.
- **Final** `prisma validate`, `prisma generate`, `prisma db seed`
  × repeated, `npm run verify`, `bun run verify`, typecheck, test,
  format, build + `git diff --check`, secret scan; no test leftover.
