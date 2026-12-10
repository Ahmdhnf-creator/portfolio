# Task 063 — Notifikasi Keamanan Email via Resend

- **Fase:** 5. Admin Auth
- **Bergantung pada:** 014, 060, 064
- **Spesifikasi PRD:** §7.4; §13; §10.2.9

## Tujuan

Email notifikasi keamanan via **Resend**:
- **Login berhasil:** kirim **setiap** login berhasil; info tanggal/waktu,
  perangkat/browser, perkiraan lokasi IP jika tersedia.
- **Login gagal:** kirim setelah **tiga kegagalan berturut-turut**; waktu,
  perangkat/browser, info lain jika tersedia; **hitungan reset setelah
  login berhasil**.
- **Account lock:** email saat dikunci **15 menit** setelah lima kegagalan
  (task 064).
- **Logout:** **tidak** kirim email.
Tidak mengubah spesifikasi; tidak menambah notifikasi lain.

## Kriteria penyelesaian

- [x] Template + trigger sesuai; reset logic; no logout email.
      *(shared `sendResendSecurityEmail`; `notifyLoginSuccess`,
      `notifyLoginFailed`, `notifyAccountLock`.)*
- [x] **Login berhasil** every successful login + triggered + verified.
- [x] Info tanggal/waktu + perangkat/browser + perkiraan lokasi IP
      jika tersedia + no test value + no printed secret.
- [x] **Login gagal** after **3 consecutive** + trigger condition
      `onConsecutiveLoginFailed`; **max3**; triggered + verified.
- [x] **Account lock** triggered + verified.
- [x] **No logout email.**
- [x] i18n id + en + Resend + no test value + no test leftover.

## Verifikasi

§13 notifikasi login sukses/gagal + lock; no logout email.
