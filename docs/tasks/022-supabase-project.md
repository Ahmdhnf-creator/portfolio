# Task 022 — Setup Supabase Project + Koneksi PostgreSQL + Verifikasi

- **Fase:** 1. Scaffold
- **Bergantung pada:** 014, 015, 021
- **Spesifikasi PRD:** §10.1; §10.2.2; §10.3.1

## Tujuan

Membuat/proyek Supabase, mendapatkan koneksi **Supabase PostgreSQL**:
runtime **pooled** (`DATABASE_URL`) dan **direct** untuk migrasi
(`DIRECT_URL`); memverifikasi koneksi; mengatur kebijakan akses (§12.2:
akses server-only; Prisma server-side; jangan expose service key ke client).

## Persyaratan & aturan dari PRD

- Database utama Supabase PostgreSQL.
- Konfigurasi koneksi pooled vs direct (§10.3.1).
- Secret hanya di env, tidak ke repo/client.

## Kriteria penyelesaian

- [ ] Supabase project aktif; PostgreSQL tersedia.
- [ ] `DATABASE_URL` (pooled) + `DIRECT_URL` (direct) terisi di env lokal.
- [ ] `SUPABASE_URL`, `SUPABASE_ANON_KEY`, key server terisi (tidak di repo).
- [ ] Koneksi DB diverifikasi (`prisma db pull`/query test atau `psql`).

## Verifikasi

Query sederhana ke database sukses; tidak ada kredensial di repo.
