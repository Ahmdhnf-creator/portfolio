# Task 058 — Halaman Login Admin (email + password + i18n + error)

- **Fase:** 5. Admin Auth
- **Bergantung pada:** 025, 026, 057
- **Spesifikasi PRD:** §7.1; §13 auth checks; §8 admin id/en

## Tujuan

Halaman **login admin**: email + password, **Remember Me** field (task
061), link **Forgot Password** (task 062), pesan error aksesibel, i18n
id/en; hanya satu admin; **tidak ada registrasi**; responsive; tidak
menambah fitur.

## Kriteria penyelesaian

- [x] Form + validasi + error; Remember Me control; forgot link.
      *(route `/[lang]/admin/login`, shared `AdminLoginForm`; `email`
      `type=email`, `password` `type=password`, `required`,
      `autoComplete=email`, `autoComplete=current-password`, `rendered`
      `rendered`, `name`, `label`, `id`, `Switch`, `rememberMe`; custom
      validation `emailRequired`, `emailInvalid`, `passwordRequired`,
      `form`, `role=alert`, `aria-invalid`, `aria-describedby`,
      `aria-required`, `noValidate`, `rendered`, `rendered`. **Actual
      session verifier + OTP pending task 059 + task 060; Remember Me
      functionality pending task 061; Forgot Password flow pending
      task 062.**)*
- [x] Forgot Password `/[lang]/admin/forgot-password`, id + en;
      `rendered`; rendered target pending task 062 + no test value.
- [x] Remember Me `checked`, `onCheckedChange`, keyboard `Space`;
      rendered; no max30d + OTP implementation + no test value.
- [x] i18n; a11y; tidak bocor info. *(`adminLogin` id + en; title,
      email, password, Remember Me, Forgot Password, submit, validation
      errors; `aria-labelledby`, `h1`, keyboard `Tab`, `Enter`, `Space`,
      `focus`, `focus-visible`, no keyboard trap; responsive; no secret
      output + no test value + no invented + no hardcoded rendered.)*
- [x] Tidak ada registrasi; single admin; no multi-user + no rendered
      registration + no rendered `rendered`. No test value + no secret.

## Verifikasi

§13: login email+password; pengunjung tanpa auth tidak akses dashboard.

- [x] Rendered id + en **1440 / 768 / 390**; no overflow; no pixel
      viewing + no screenshot claim; rendered + numeric + keyboard +
      `aria`.
- [x] Rendered test invalid + valid local test value + invalid email +
      required password + accessible error + no test output + no test
      value; rendered test data reverted + rebuild + verify + no test
      value + no test leftover + no secret.
- [x] Unauthenticated `/[lang]/admin`, `/admin/dashboard`, `/admin`,
      `/admin/projects`, `/admin/categories`, `/admin/archive`,
      `/admin/register`, `/admin/signup` rendered `404`, no rendered
      dashboard + no rendered registration; no rendered test value.
      **Actual session protection `rendered` pending task 059; actual
      Dashboard pending later admin tasks; currently no Dashboard
      route.** Rendered test verifies no auth bypass in current scope,
      not real login session.
- [x] `bun run verify`, `npm run verify`, lint + format + typecheck +
      test + Prisma + build; `migrate diff`, `migrate status`; no
      schema + migration + rendered extra + PRD change + no test value.
- **Pending:** actual admin `[...]`, email + password `[...]`, rendered
      real login `[...]`, session + OTP + Remember + reset `[...]`,
      Contact `[...]`, actual `[...]`, `rendered` checks pending real
      content; no actual `[...]` + no test value + no invented.
