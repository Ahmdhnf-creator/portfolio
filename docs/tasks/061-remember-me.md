# Task 061 — Remember Me (Maks 30 Hari)

- **Fase:** 5. Admin Auth
- **Bergantung pada:** 058, 059, 060
- **Spesifikasi PRD:** §7.1; §13 remember me check

## Tujuan

**Remember Me** pada login; sesi maksimal **30 hari**; selama remember-me
valid **OTP tidak diminta ulang** (§7.2); session proteksi mengikuti task
014; tidak memperpanjang di luar 30 hari; tidak mengubah OTP flow.

## Kriteria penyelesaian

- [ ] Persist session ≤30d; otp-skip semantics; secure cookie.

## Verifikasi

§13 Remember Me ≤30 days; OTP not re-requested while valid.
