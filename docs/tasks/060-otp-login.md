# Task 060 — OTP pada Login Baru (2 menit, 5 attempt, 3/10 menit) + Resend

- **Fase:** 5. Admin Auth
- **Bergantung pada:** 014, 059
- **Spesifikasi PRD:** §7.2; §13 OTP checks; §10.2.9 Resend

## Tujuan

**OTP diperlukan pada proses login baru**; tidak diminta ulang selama
**Remember Me** valid (§7.1/§7.2); **masa berlaku 2 menit**; **maks 5
percobaan** per OTP; **maks 3 permintaan OTP per 10 menit**; kirim via
**Resend**; verifikasi OTP aman (tidak expose); integrasi Supabase Auth
mengikuti task 014; tidak mengubah fitur lain.

## Kriteria penyelesaian

- [ ] Flow OTP login baru; remember-me bypass valid; expiry; attempt
      limit; request rate limit; Resend send.

## Verifikasi

§13 OTP; timer 2 menit; limit test.
