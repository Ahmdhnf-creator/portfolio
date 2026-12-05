# Wireframe (teks) — Public + Admin (task 017)

> Wireframe **teks** sesuai PRD §4–§6 + §9 + task 012 + teknologi §10.
> **Tidak menambah halaman/menu/fitur.** Urutan Home §5.1; Works §5.3;
> About §5.2; Contact §5.4; Footer §5.5; admin **sidebar saja §4.2**;
> menu order; **Logout bawah**; **View Portfolio**. Ketiga breakpoint:
> **Desktop**, **Tablet**, **Mobile**. i18n id/en. Tidak ada elemen
> bertentangan PRD. (Visual detail saat implementasi; bukan keputusan baru.)

Legenda: `[ ]` komponen; `…` isi dinamis; `{ }` placeholder konten.

---

## A. PUBLIC WEBSITE

### Navbar (semua halaman; §4.1; task 028)
**Floating Capsule, sticky, mobile, tidak top navbar admin.**

Desktop/Tablet:
```
┌──────────────────────────────────────────────────────────────┐
│ ( (capsule) Home   About   Works   Contact   [Download CV] (id/en) ) │  ← sticky
└──────────────────────────────────────────────────────────────┘
```
Mobile:
```
┌──────────────────────────────────┐
│ (capsule) [logo/name]  [☰] (id/en)│  ← sticky; menu mobile; CV
└──────────────────────────────────┘
```
Tautan pasti: Home, About, Works, Contact + **Download CV**; **language
switch id/en**; tidak menambah menu.

### A1. HOME (§5.1; urutan pasti)
```
[ Navbar ]
1) HERO  Typography Focus + Creative Motion
   {Hanif Abqari} {Creative Designer & Developer}
   [foto portrait natural]
   [Explore My Work] [Get in Touch]
2) ABOUT PREVIEW   {pengenalan singkat} [→ About]
3) EXPERTISE   [Graphic Design][UI/UX Design][Web Development][App Development]
4) FEATURED WORKS  max 3 kartu konsisten [Featured/Highlight] → modal
5) CONTACT   {cara menghubungi/tautan} …
[ Footer ]
```
- Hero CTA tidak ditambah; empat bidang pasti; featured max3 + ordering.
Desktop: hero 2-kolom; tablet: stack; mobile: full-width; grid responsif.

### A2. ABOUT (§5.2; Professional Profile)
```
[ Navbar ]
Personal Introduction {…}
Skills & Expertise  (kartu visual + editorial typography; daftar tanpa
   deskripsi panjang; 4 bidang)
Tools & Technologies (Icon Grid; Design Tools / Programming Languages /
   Frameworks & Libraries / Development Tools)
[foto portrait]
(+ Education/Experience? NO v1 — task 003)
[ Footer ]
```
Responsif; tidak menambah bagian.

### A3. WORKS (§5.3)
```
[ Navbar ]
FILTER: kategori utama [All Graphic UI/UX Web App…] + subkategori (dinamis;
   tidak hardcoded; tidak ada search nama)
EDITORIAL GRID kartu (rasio gambar fleksibel; 1 gambar utama; sama modal;
   Featured dulu + non-featured terbaru; max3 featured; hanya Published)
   ┌──┐ ┌──┐ ┌──┐ …
   └──┘ └──┘ └──┘
klik kartu → MODAL Medium:
   ┌──────────────────────┐
   │ gambar rasio asli    │  tidak dicrop
   │ {nama} {kategori}    │  deskripsi singkat
   │                      │  TIDAK tahun/tools/URL/GitHub
   │            [✕]       │  keyboard-operable
   └──────────────────────┘
[ Footer ]
```
- **Tidak ada pencarian nama.** Kategori/subkategori filter sync admin.
- Kategori utama pasti 4 + subkategori contoh PRD + admin-managed.
Responsif grid; modal responsif.

### A4. CONTACT (§5.4)
```
[ Navbar ]
{judul} 
Email … | WhatsApp … | Instagram … | GitHub … | LinkedIn … (final;
   kosong→disembunyikan; kanal hanya ini; TIDAK ada form kontak)
[ Footer ]
```

### A5. 404 (task 009)
```
[ Navbar ]
{Halaman tidak ditemukan / Page not found}
{pesan}  [Kembali ke Beranda/Back to Home] [Lihat Karya/View Works]
[ Footer ]
```

### FOOTER (§5.5; semua halaman; Creative)
```
[aksen grafis/warna]
HANIF ABQARI  (tipografi besar)
{tagline singkat}
Home  About  Works  Contact
[social icons …]
© … {copyright}
```
Responsif.

---

## B. ADMIN DASHBOARD (§4.2; **sidebar saja, tidak top navbar**; task 067)

**Sidebar (kiri; mobile drawer):** menu **Dashboard · Projects · Categories
· Archive · View Portfolio · Logout**; **Logout di bagian bawah**;
**View Portfolio** → public (§6.10); **tidak menambah menu**; language
switch admin; tema light/dark toggle; area profil/akun. i18n id/en.

### LOGIN (§7; task 058) — terpisah, tanpa sidebar
```
email [____] password [____] [Remember Me]
[Login]  [Forgot Password]
→ OTP login baru (2m; 5; 3/10m) task 060
```
Hanya admin; tidak registrasi.

### B1. DASHBOARD (§6.1; task 070)
```
[sidebar]  Statistik: [Total][Published][Draft][Archived]
           Recent Projects …
           (tema toggle; bahasa; tidak ada analytics pengunjung)
```

### B2. PROJECTS (§4.2; §6.2; task 075+)
```
[sidebar]
[Create Project]  +  daftar project (status; featured; kategori; edit; hapus)
   tidak ada search nama
CREATE/EDIT form: Project Title | Category | Subcategory | Thumbnail |
   Description | Status(Draft/Published/Archived) | Featured(≤3) | …
   upload JPG/JPEG/PNG/WebP ≤10MB 1 gambar utama replace + notif
DELETE dialog persis: "Hapus Project?" "Apakah kamu yakin ingin menghapus
   project ini?" [Batal][Hapus]
```
Responsif; featured max3; feedback task 074; tidak menambah field produk.

### B3. CATEGORIES (§6.4; task 084–087)
```
[sidebar]
Kategori utama: [add][edit][delete] + subkategori [add][edit][delete]
   + pindahkan subkategori + hapus-dipakai rule task 010 + sync public
```

### B4. ARCHIVE (§6.6; task 088–089)
```
[sidebar] daftar Archived + restore → pilih Draft/Published (default Draft)
```

### B5. SETTINGS / profil & perangkat (§6.8/§6.9; task 071–073)
```
profil: nama | email(verifikasi) | foto profil
ganti password (password lama) + akhiri sesi perangkat lain
Device: nama perangkat|browser|OS|IP|lokasi-if|waktu login terakhir|aktif
   [logout satu perangkat][logout semua perangkat lain]
(tema + bahasa tersimpan task 068/069)
```
**Tidak menambah menu baru di luar §4.2.**

### LOGOUT dialog persis (§6.7; task 065)
```
"Keluar dari Dashboard?" "Apakah kamu yakin ingin keluar dari Dashboard
Admin?" [Batal][Logout]   (no email logout)
```

---

## C. Responsif & aksesibilitas (§9; ketiga breakpoint)

- **Desktop/tablet/mobile** semua halaman + dashboard + form + modal +
  navbar + sidebar (drawer); tidak overflow kritis.
- **A11y §9.3:** label kontrol; **fokus keyboard terlihat**; kontras
  memadai; **modal keyboard-operable**; dialog konfirmasi keyboard;
  form label. Tidak mengurangi; tidak menambah.

## Ceklist vs PRD

§4 navigasi; §5 halaman/section order; §6 admin; §9 UI; task 012;
task 003 (Education/Experience tidak v1); **no search**; **no extra
menu/page/feature**; **kata dialog PRD persis**; i18n; teknologi §10.
