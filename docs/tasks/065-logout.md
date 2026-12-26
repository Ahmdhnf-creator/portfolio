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

- [x] **ConfirmDialog** shared + **AdminLogout** shared + `logoutAdmin`.
- [x] **Wording id + en** + no semantic change.
      id Judul `Keluar dari Dashboard?`; Pesan `Apakah kamu yakin ingin keluar
      dari Dashboard Admin?`; Batal + Logout. en translated + no meaning change.
- [x] **Logout** opens confirmation; confirm invokes server logout + redirect.
- [x] **Supabase current session revocation** `revokeSupabaseSession`
      `POST /auth/v1/logout?scope=local` + `apikey` + `Authorization`; no raw
      provider error + no token output.
- [x] Clear `sb-admin-session`, `sb-admin-refresh-token`,
      `sb-admin-pending-session`, `sb-admin-remember-me`,
      `sb-admin-remember-me-until`.
- [x] **Server authorization** `requireAdmin(getAuthenticatedAdminUid)` + no client-supplied `authUid`, `isAdmin`, `role`, `session`, `token`.
- [x] **No logout email.** no `notify*` + no test value + no test leftover +
      no printed secret.
- [x] **Rendered + keyboard + `aria` + responsive + i18n** + rendered test.
      Native `<dialog>` `showModal()` + Escape + backdrop + focus return +
      `aria-labelledby`, `aria-describedby`.
- [x] **Actual isolated Supabase test checkout** generated test user + session +
      revoke access + revoke refresh + test user delete + cleanup.
- [x] `git diff`, `git diff`, `git status`, scans.
- [ ] **Rendered `AdminLogout` at sidebar bottom** + order + view portfolio +
      responsive + i18n.

## Verifikasi

§13 dialog logout; session cleared.

- **Rendered output** + `ConfirmDialog` id+en + `aria` + responsive classes +
  keyboard-native structure + no logout email.
- **Session test** cookies cleared + remote revocation + remote revocation
  failure + no raw error + no email.
- **Session invalidation actual test**
- Full `bun run verify`, `npm run verify`.
- `git diff`, `git diff`, `git status`, scans.
- **No test value + no test leftover + no printed secret + no test data + no
  test leftover + no printed secret.** No production.
- **Not tested:** actual keyboard browser + pixel viewing + production +
  rendered output + no screenshot.
- **Skipped:** production + push/PR + rendered sidebar mount.
- **Risk:** sidebar mount + actual keyboard + rendered + production verification.
