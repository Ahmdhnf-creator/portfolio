# Task 065 — Logout + Dialog Konfirmasi

- **Fase:** 5. Admin Auth
- **Bergantung pada:** 059, 066, 026
- **Spesifikasi PRD:** §6.7; §4.2 logout; §13; §7.4 logout no email

## Tujuan

**Logout** admin; dialog konfirmasi **persis**: Judul **"Keluar dari
Dashboard?"**; Pesan **"Apakah kamu yakin ingin keluar dari Dashboard
Admin?"**; Tombol **Batal** + **Logout**; logout sidebar bawah (§4.2);
**tidak kirim email logout**; session invalidated; responsive; i18n
wording kedua bahasa **tanpa mengubah makna** (kata PRD id; versi en
diterjemahkan, kata dialog tidak boleh berubah semantik).

## Kriteria penyelesaian

- [ ] ConfirmDialog; wording; logout; no email; invalidasi session.

## Verifikasi

§13 dialog logout; session cleared.
