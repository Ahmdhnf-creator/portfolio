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

- [x] Supabase project aktif; PostgreSQL tersedia.
- [x] `DATABASE_URL` (pooled) + `DIRECT_URL` (untuk migrasi) terisi di env
      lokal — lihat catatan IPv6 di bawah.
- [x] `SUPABASE_URL`, `SUPABASE_ANON_KEY`, key server terisi (tidak di repo).
- [x] Koneksi DB diverifikasi (query test `SELECT 1` nyata via
      `scripts/verify-db-connection.mjs` — TLS + SCRAM-SHA-256, dua-duanya
      PASS; tanpa `psql`/Prisma di mesin ini).

## Verifikasi

Query sederhana ke database sukses; tidak ada kredensial di repo.

## Keputusan & temuan (task 022)

- **Koneksi terverifikasi:** `SELECT 1` sukses ke `DATABASE_URL` (transaction
  pooler `:6543`) dan `DIRECT_URL` (`:5432`) dengan TLS + SCRAM-SHA-256.
  Script: `scripts/verify-db-connection.mjs` (modul bawaan Node; membaca
  `.env.local`; tidak menampilkan/menyimpan kredensial).
- **`DIRECT_URL` = shared pooler session mode (`:5432`, IPv4), bukan host
  direct.** Alasan (fakta infra, bukan perubahan PRD): host direct
  `db.<ref>.supabase.co` di plan Free **hanya punya record AAAA/IPv6**
  sejak Jan 2024 (docs Supabase); mesin dev ini dan Vercel **IPv4-only** →
  host direct tidak terjangkau untuk `prisma migrate`. Nama env tetap
  `DIRECT_URL` (task 021) dan fungsinya tetap koneksi migrasi (§10.3.1);
  hanya nilai host-nya yang memakai jalur resmi Supabase untuk kasus ini.
  Alternatif mengembalikan host direct asli: **IPv4 add-on** (berbayar,
  plan Pro+) atau jaringan ber-IPv6 — keputusan user, tidak diwajibkan PRD.
- **TLS:** rantai sertifikat pooler diterbitkan CA Supabase (tidak ada di
  trust store Node bawaan) → mode koneksi = `sslmode=require` (enkripsi,
  verifikasi rantai penuh tidak dipakai) — mengikuti dokumentasi Supabase;
  bukan pemotongan keamanan auth (auth tetap SCRAM + TLS).
- **Kebijakan akses server-only (§12.2/§7.5):** semua kredensial hanya di
  `.env.local` (git-ignored, terverifikasi `git check-ignore`); tidak ada
  nilai secret ter-commit atau tercetak; `SUPABASE_SERVICE_ROLE_KEY` dan
  `RESEND_API_KEY` hanya untuk kode server (task 032+), tidak pernah ke
  client. Prisma Client server-side (task 023).
- **Catatan RLS:** saat pembuatan project, opsi "Grant API access to new
  tables automatically" ikut tercentang dan "Enable RLS on new tables
  automatically" tidak; app memakai Prisma server-side + authorization
  sendiri, tetapi kebijakan RLS tabel app diverifikasi/diatur pada task
  091 (bukan task ini). Tabel internal Supabase Auth tidak disentuh.
- `RESEND_API_KEY` masih kosong — sesuai rencana (task 060/063).
