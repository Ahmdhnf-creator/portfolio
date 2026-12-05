# Task 064 — Rate Limiting + Lock 15 Menit + IP-Based + Reset Hitungan

- **Fase:** 5. Admin Auth
- **Bergantung pada:** 059, 060
- **Spesifikasi PRD:** §7.4 Account lock; §7.2 OTP limits; §7.5 rate limiting

## Tujuan

**Akun dikunci 15 menit setelah lima kegagalan login**; **pembatasan
percobaan berbasis IP** juga; admin notifikasi email (task 063); hitungan
gagal **reset setelah login berhasil**; OTP limits task 060; **rate
limiting** mengikuti praktik §7.5; tidak mengubah aturan; tidak mengekspos.

## Kriteria penyelesaian

- [ ] Lock 15 min; IP rate limit; account rate limit; reset; unlock.

## Verifikasi

§13 5 failures→15 min lock; IP-based limit; reset.
