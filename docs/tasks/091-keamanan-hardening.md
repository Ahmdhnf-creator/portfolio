# Task 091 — Keamanan: Cookie/Session, Secret Hygiene, No Client Secret, Rate Limit Review

- **Fase:** 10. Security & Quality Hardening
- **Bergantung pada:** 014, 015, 059, 064, 090
- **Spesifikasi PRD:** §7.5; §12.2; §10.4

## Tujuan

Implementasi & review praktik keamanan web layak (§7.5): **penyimpanan
password** ditangani Supabase Auth + **hashing**; **proteksi session/cookie**;
**rate limiting**; **validasi OTP**; **invalidasi sesi**; **tidak mengekspos
kredensial/token rahasia ke client**; secret hanya env; CSRF/XSS dasar;
**tidak memperluas**; konsisten task 014.

## Kriteria penyelesaian

- [ ] Security checklist; no secret client; cookie flags; review.

## Verifikasi

Security test; grep no secrets; checklist §7.5.
