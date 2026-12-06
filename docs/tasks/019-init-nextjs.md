# Task 019 — Init Project Next.js + TypeScript + Tailwind + Struktur Folder

- **Fase:** 1. Scaffold
- **Bergantung pada:** 001, 015
- **Spesifikasi PRD:** §10.1; §12.7

## Tujuan

Membuat project **Next.js (App Router) + React + TypeScript (strict) +
Tailwind CSS** kosong yang bisa dijalankan, dengan struktur folder
`src/app`, `src/components`, `src/lib`, `src/i18n`, `src/types`, `public`
(mengacu rencana task 015; layout putuskan saat implementasi).

## Persyaratan & aturan dari PRD

- Teknologi hanya Next.js/React/TypeScript/Tailwind (+ dependency yang
  ditambah eksplisit pada task berikutnya; tidak ada teknologi lain).
- Tidak menambah fitur apa pun pada scaffold.

## Lingkup

Init, `.gitignore`, `.env.example`, skeleton routing; belum ada halaman final.

## Kriteria penyelesaian

- [x] `npm run dev` jalan; `npm run build` sukses kosong.
- [x] TypeScript strict aktif.
- [x] Struktur folder dibuat; commit baseline.

## Verifikasi

`npm run typecheck`, `npm run build`, `npm run dev` smoke.
