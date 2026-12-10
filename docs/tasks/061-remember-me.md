# Task 061 — Remember Me (Maks 30 Hari)

- **Fase:** 5. Admin Auth
- **Bergantung pada:** 058, 059, 060
- **Spesifikasi PRD:** §7.1; §13 remember me check

## Tujuan

**Remember Me** pada login; sesi maksimal **30 hari**; selama remember-me
valid **OTP tidak diminta ulang** (§7.2); session proteksi mengikuti task
014; tidak memperpanjang di luar 30 hari; tidak mengubah OTP flow.

## Kriteria penyelesaian

- [x] **Persist session ≤30d** `REMEMBER_ME_MAX_MS=30*24*60*60*1000`.
- [x] **OTP-skip semantics** `hasValidRememberMeSession`, `rememberMe`,
      `rememberUntil`, verified Supabase + Admin + session.
- [x] **Secure cookie** `httpOnly`, `secure`, `sameSite=lax`, `path=/`.
- [x] Remember rendered + test + verify.
- [x] Cookies `sb-admin-session`, `sb-admin-refresh-token`,
      `sb-admin-remember-me`, `sb-admin-remember-me-until`, `maxAge`.
- [x] Session `maxAge=30d` if remember; short session otherwise; verified.
- [x] verified.

## Verifikasi

§13 Remember Me ≤30 days; OTP not re-requested while valid.

- [x] Rendered **Remember Me** on credentials + passed through OTP;
      no test value + no test leftover + no secret.
