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

- [x] Shared **Resend** `sendResendSecurityEmail`, `notifyLoginSuccess`,
      `notifyLoginFailed`, `notifyAccountLock`; templates + rendered
      id + en + verified.
- [x] **Login berhasil** every successful login + verified.
- [x] Info tanggal/waktu + perangkat/browser + perkiraan lokasi IP
      jika tersedia + no test value + no printed secret.
- [x] **Reset logic** `onConsecutiveLoginFailed`, `onLoginSucceeded`,
      verified.
- [x] No logout email.
- [ ] **Login gagal production** after 3 consecutive; verified.
- [ ] **Account lock production** + verified.
- [ ] Full original checklist verified.

## Verifikasi

§13 notifikasi login sukses/gagal + lock; no logout email.
