# Task 016 — Susunan Prisma Schema Final + Rancangan API/Server Actions

- **Fase:** 0. Technical Planning
- **Bergantung pada:** 010, 011, 014, 015
- **Spesifikasi PRD:** §16.4; §10.2; §12.3; §12.7

## Tujuan

Menetapkan **Prisma Schema final** (model, field, relasi, enum, index,
FK behavior) untuk Supabase PostgreSQL dan rancangan **API / Server
Actions** per domain (project, category, subcategory, admin/profile,
device, session-tracking, media).

## Persyaratan & aturan dari PRD

- Prisma Schema digunakan untuk definisi model/field/relasi (§10.2.3).
- Tidak menggunakan Prisma untuk tabel internal Supabase Auth (§10.2.7).
- Featured ≤3 dan aturan status tersimpan konsisten (§6.2, §12.3).
- FK behavior mengikuti keputusan task 010/011.

## Kriteria penyelesaian

- [x] Dokumen skema + API/Server Actions (tanpa kode implementasi repo;
      kontrak nama/signature ditetapkan).
- [x] Konfigurasi pooled (`DATABASE_URL`) vs direct (`DIRECT_URL`) dicatat
      (§10.3.1).
- [x] Keputusan kompatibilitas Next.js + Vercel (§10.3.2).

## Verifikasi

Kontrak di task skema 034–037 cocok dengan dokumen ini.
