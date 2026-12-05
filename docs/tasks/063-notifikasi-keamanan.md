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

- [ ] Template + trigger sesuai; reset logic; no logout email.

## Verifikasi

§13 notifikasi login sukses/gagal + lock; no logout email.
