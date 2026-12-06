# Task 021 — Baseline Git + `.env.example` + Konfigurasi Environment

- **Fase:** 1. Scaffold
- **Bergantung pada:** 019
- **Spesifikasi PRD:** §10.4 Environment Variables; §7.5 tidak mengekspos secret

## Tujuan

Menetapkan konfigurasi environment tanpa menulis nilai rahasia:
`.env.example` berisi nama var (§10.4), `.env*` di-ignore, secret hanya di
env dev/deployment; baseline commit.

## Kriteria penyelesaian

- [x] `.env.example` berisi `DATABASE_URL`, `DIRECT_URL`, `SUPABASE_URL`,
      `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (key server, nama
      saja), `RESEND_API_KEY`, + catatan task 015 — **tanpa nilai**.
- [x] `.gitignore` mengabaikan `.env`, `.env.local`, dll.; `!.env.example`;
      tidak ada secret ter-commit.
- [x] Commit baseline scaffold.

## Verifikasi

`git check-ignore .env.local` sukses; tidak ada secret di repo.
