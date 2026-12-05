# Task 014 — Keputusan: Detail Session & Device Management (Supabase Auth)

- **Fase:** 0. Technical Planning
- **Bergantung pada:** 002
- **Spesifikasi PRD:** §7.5; §6.9 Device Management; §7.1; §14 "Authentication/session implementation"; §14 teknologi sisa

## Tujuan

Menetapkan implementasi session & device management di atas **Supabase Auth**:
proteksi session/cookie, invalidasi sesi, strategi tracking perangkat
(nama perangkat, browser, OS, IP, perkiraan lokasi jika tersedia, waktu login
terakhir, status aktif), dan integrasi notifikasi Resend.

## Persyaratan & aturan dari PRD

- Jangan ganti Supabase Auth; Prisma tidak mengelola tabel internal auth (§10.2.7).
- Remember Me ≤30 hari (§7.1); invalidasi sesi saat logout perangkat,
  ganti email/password, logout-all (§6.8); aksi logout 1/semua lain (§6.9).
- Tidak mengekspos kredensial/token rahasia ke client (§7.5).

## Kriteria penyelesaian

- [x] Keputusan session/cookie + invalidasi ditetapkan.
- [x] Sumber data device tracking ditetapkan + bagaimana disimpan (tabel app
      Prisma terpisah; bukan tabel auth internal).
- [x] Keputusan dicatat; siap dikonsumsi task 059–066, 071–073.

## Keputusan (Ruling)

**Supabase Auth** (tidak diganti); Prisma **tidak** mengelola tabel
internal auth (§10.2.7); Prisma hanya tabel app (Admin, Device, dll.).

### Session & cookie

- Session token dikelola Supabase Auth; **cookie `httpOnly`, `secure`,
  `sameSite`, tidak di-expose ke client JS**; **token/secret tidak
  dikodekan/dikirim client** (§7.5); server memverifikasi session
  server-side (task 059); refresh token Supabase.
- **Remember Me ≤30 hari** (§7.1); selama remember-me valid **OTP tidak
  diminta ulang** (§7.2, task 060/061); tidak melebihi 30 hari.
- **Invalidasi sesi** (task 066): logout perangkat (073); logout semua
  perangkat lain; **perubahan email/password mengakhiri sesi perangkat
  lain** (§6.8, task 071/072); logout (065); lock (064). Mekanisme pakai
  kemampuan Supabase Auth session revocation yang tersedia + tandai
  `Device.isActive=false`. **Tidak** membuat sistem auth paralel.

### Device tracking (§6.9; tabel app Prisma terpisah `Device`)

Sumber data perangkat dicatat **saat login**; disimpan di tabel app
Prisma `Device` (bukan tabel auth internal); **tidak** menambah aksi di
luar PRD. Field per §6.9:
- **nama perangkat**, **browser**, **sistem operasi**, **IP**,
  **perkiraan lokasi jika tersedia**, **waktu login terakhir**,
  **status aktif/tidak**; + pengenal sesi + relasi Admin.
- User-agent di-parse untuk browser/OS/nama; IP dari request; lokasi
  perkiraan jika tersedia (tidak diarang); update waktu login terakhir
  setiap login; tandai aktif; update saat logout.
- **Aksi §6.9:** **logout dari satu perangkat**; **logout dari semua
  perangkat lain**; integrasi invalidasi (066).

### Integrasi notifikasi (Resend; tidak mengubah §7.4)

- Login berhasil → email setiap kali (waktu, perangkat/browser, lokasi
  IP jika tersedia) (task 063).
- Login gagal ×3 berturut → email (task 063); reset setelah login berhasil.
- Lock 15 menit setelah 5 gagal → email admin (task 063/064).
- Data perangkat/IP diambil dari tracking ini; **tidak** menambah
  notifikasi; tidak mengekspos secret.

## Catatan kejujuran teknis

Detail API Supabase session revocation bergantung versi Supabase Auth;
kemampuan tepat diverifikasi saat implementasi (task 059/066). PRD §7.5
mensyaratkan praktik keamanan, bukan API spesifik; tidak mengarang nama
fungsi Supabase. Perkiraan lokasi hanya "jika tersedia".

## Ruling (executing-plans)

PRD §10.2.6 mengikunci Supabase Auth + §10.2.7 Prisma batas; §6.9/§7
mensyaratkan device + invalidasi; detail ditunda ke technical planning.
Ruling memilih **cookie aman + server verify + remember-me + invalidasi
+ tabel `Device` app Prisma + Resend hook**, tidak membuat auth paralel,
tidak menyentuh tabel auth internal. **Biaya jika salah:** verifikasi
kapabilitas Supabase versi terpasang saat task 059/066; rendah.

## Verifikasi

Terdokumentasi; konsisten dengan Supabase Auth + Prisma boundaries §10.
