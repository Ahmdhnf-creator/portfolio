# PRODUCT REQUIREMENTS DOCUMENT (PRD)

## Personal Portfolio --- Hanif Abqari

**Versi:** 1.1 --- Draft\
**Tanggal:** 5 Desember 2026\
**Status:** Draft berdasarkan Brainstorming 1--65; direvisi untuk
integrasi Prisma ORM dan finalisasi keputusan teknologi

------------------------------------------------------------------------

## 1. Ringkasan Produk

Personal Portfolio Hanif Abqari adalah website portofolio pribadi yang
menampilkan karya dan kemampuan dalam dua bidang utama: desain kreatif
dan pengembangan perangkat lunak. Website berfungsi sebagai media
profesional untuk memperkenalkan pemilik, menampilkan hasil karya, serta
menyediakan jalur komunikasi bagi pengunjung.

Website memiliki dua area: - **Public Website:** dapat diakses siapa pun
untuk melihat profil dan karya. - **Admin Dashboard:** area privat untuk
mengelola project portofolio.

Pengunjung hanya dapat melihat konten yang dipublikasikan. Pengelolaan
konten dilakukan oleh satu akun admin.

## 2. Tujuan Produk

1.  Menampilkan identitas profesional Hanif Abqari sebagai Creative
    Designer & Developer.
2.  Mengelompokkan karya ke dalam bidang Graphic Design, UI/UX Design,
    Web Development, dan App Development.
3.  Memudahkan pengunjung menemukan dan melihat detail karya.
4.  Memudahkan admin menambah, mengubah, menerbitkan, mengarsipkan, dan
    menghapus project.
5.  Menyediakan pengalaman yang konsisten pada desktop, tablet, dan
    perangkat mobile.
6.  Mendukung bahasa Indonesia dan Inggris.

### 2.1 Bukan Tujuan Versi Ini

-   Menyediakan akun atau registrasi untuk pengunjung.
-   Menyediakan analytics pengunjung.
-   Menyediakan CMS untuk mengubah seluruh konten Home/About/Contact
    dari dashboard.
-   Menyediakan pencarian project berdasarkan nama.
-   Memprioritaskan SEO lanjutan pada tahap awal; pembahasan SEO
    ditunda.

## 3. Pengguna dan Hak Akses

### 3.1 Pengunjung

Pengunjung dapat: - Membuka halaman Home, About, Works, dan Contact. -
Melihat project yang berstatus Published. - Memfilter project
berdasarkan kategori dan subkategori. - Membuka detail project melalui
modal. - Mengganti bahasa website. - Mengakses tautan kontak dan
mengunduh CV.

Pengunjung tidak dapat: - Login atau membuat akun. - Menambah, mengedit,
menghapus, mengarsipkan, atau menerbitkan project. - Melihat project
Draft atau Archived.

### 3.2 Admin

Sistem hanya menyediakan satu akun admin. Admin dapat: - Login dan
logout. - Mengelola project (Create, Read, Update, Delete). - Mengelola
kategori dan subkategori. - Mengunggah atau mengganti gambar project. -
Mengatur status project. - Menentukan maksimal tiga project Featured. -
Mengelola sesi dan perangkat yang login. - Mengubah profil dan
pengaturan dashboard.

## 4. Struktur Halaman dan Navigasi

### 4.1 Public Website

Halaman utama: 1. Home 2. About 3. Works 4. Contact

Navbar: - Home - About - Works - Contact - Download CV

Perilaku navbar: - Menggunakan gaya Floating Capsule. - Tetap terlihat
ketika halaman di-scroll (sticky). - Memiliki adaptasi navigasi untuk
perangkat mobile. - Menyediakan pengalih bahasa Indonesia/English.

### 4.2 Admin Dashboard

Navigasi menggunakan sidebar saja, tanpa top navbar.

Menu sidebar: - Dashboard - Projects - Categories - Archive - View
Portfolio - Logout

Logout ditempatkan di bagian bawah sidebar.

## 5. Persyaratan Public Website

### 5.1 Home

Urutan section: 1. Hero 2. About Preview 3. Expertise 4. Featured Works
5. Contact

Hero: - Nama: Hanif Abqari. - Posisi: Creative Designer & Developer. -
Gaya utama Typography Focus. - Menggunakan foto portrait natural. -
Menggunakan animasi Creative Motion. - CTA: Explore My Work dan Get in
Touch.

About Preview: - Menampilkan pengenalan singkat. - Mengarahkan
pengunjung ke halaman About.

Expertise: - Menampilkan empat bidang: Graphic Design, UI/UX Design, Web
Development, App Development.

Featured Works: - Menampilkan maksimal tiga project. - Semua kartu
Featured memiliki ukuran yang konsisten. - Memiliki label Featured atau
Highlight. - Project Featured ditampilkan sebelum project lainnya pada
halaman Works.

Contact: - Menampilkan cara menghubungi atau mengikuti pemilik.

### 5.2 About

Gaya halaman: Professional Profile.

Bagian yang telah disepakati: - Personal Introduction. - Skills &
Expertise. - Tools & Technologies. - Foto portrait.

Skills & Expertise: - Menggunakan kombinasi visual cards dan editorial
typography. - Menampilkan daftar skill tanpa deskripsi panjang. -
Mengelompokkan skill dalam empat bidang: Graphic Design, UI/UX Design,
Web Development, dan App Development.

Tools & Technologies: - Menggunakan Icon Grid. - Dikelompokkan menjadi
Design Tools, Programming Languages, Frameworks & Libraries, dan
Development Tools.

**Pending Decision:** - Apakah bagian Education dan Experience akan
ditampilkan. - Daftar final skills. - Daftar final tools dan
technologies. - Isi teks Personal Introduction.

### 5.3 Works

Kategori utama: 1. Graphic Design 2. UI/UX Design 3. Web Development 4.
App Development

Contoh subkategori awal (daftar bersifat dinamis dan dapat dikelola
admin):

**Graphic Design** - Logo - Poster - Social Media - Lanyard - ID Card -
Banner - Apparel - Packaging

**UI/UX Design** - Website Interface - Mobile App - Dashboard -
Wireframe - Prototype

**Web Development** - Landing Page - Company Profile - Web Application -
E-Commerce

**App Development** - Android - iOS - Cross-Platform

Persyaratan: - Menggunakan layout Editorial Grid. - Filter kategori
utama dan subkategori bersifat interaktif. - Kategori dan subkategori
tidak boleh dikunci secara hardcoded; admin dapat mengelolanya. - Tidak
menyediakan fitur pencarian project berdasarkan nama. - Project Featured
tampil terlebih dahulu. - Project non-featured diurutkan dari yang
paling baru. - Satu project menggunakan satu gambar utama. - Gambar yang
sama digunakan pada kartu project dan modal detail. - Kartu mendukung
rasio gambar yang fleksibel. - Modal mempertahankan rasio asli gambar
dan tidak memotong gambar.

Project Detail Modal: - Ukuran Medium. - Dibuka ketika pengunjung
mengklik project. - Menampilkan thumbnail/cover, nama project, kategori,
dan deskripsi singkat. - Tidak menampilkan tahun, tools, live URL, atau
GitHub link pada spesifikasi saat ini.

### 5.4 Contact

Halaman Contact dibuat sederhana dan tidak menggunakan form kontak.

Informasi yang dapat ditampilkan: - Email - WhatsApp - Instagram -
GitHub - LinkedIn

Daftar tautan dan informasi final masih menunggu konfirmasi pemilik.

### 5.5 Footer

Footer menggunakan gaya Creative: - Tipografi besar "HANIF ABQARI". -
Tagline singkat. - Tautan Home, About, Works, dan Contact. - Ikon media
sosial. - Copyright. - Aksen warna dan elemen grafis.

Tagline final masih Pending Decision.

## 6. Persyaratan Admin Dashboard

### 6.1 Dashboard Overview

Dashboard menampilkan statistik yang diperbarui otomatis: - Total
Projects - Published - Draft - Archived - Recent Projects

Dashboard memiliki: - Tema Light dan Dark. - Pengalih tema. - Preferensi
tema disimpan sehingga pilihan terakhir digunakan kembali. - Bahasa
Indonesia dan English. - Preferensi bahasa dashboard disimpan.

### 6.2 Project Management

Admin dapat: - Membuat project. - Melihat daftar dan detail project. -
Mengedit project. - Menghapus project. - Mengunggah atau mengganti
gambar. - Mengubah status project. - Mengatur Featured.

Form project versi awal: - Project Title - Category - Thumbnail -
Description

Aturan Featured: - Maksimal tiga project Featured. - Jika batas tiga
project sudah tercapai, sistem harus mencegah admin menetapkan Featured
ke project tambahan sampai salah satu pilihan dilepas.

### 6.3 Status Project

  -----------------------------------------------------------------------
  Status                              Perilaku
  ----------------------------------- -----------------------------------
  Draft                               Hanya dapat dilihat admin; tidak
                                      tampil di public website.

  Published                           Tampil di public website.

  Archived                            Disembunyikan dari public website,
                                      tetapi tetap tersimpan dan dapat
                                      dipulihkan.

  Deleted                             Dihapus secara permanen.
  -----------------------------------------------------------------------

Penghapusan project memerlukan dialog konfirmasi:

**Judul:** Hapus Project?\
**Pesan:** Apakah kamu yakin ingin menghapus project ini?\
**Tombol:** Batal dan Hapus.

### 6.4 Category Management

Admin dapat: - Menambah kategori utama. - Mengedit kategori utama. -
Menghapus kategori utama. - Menambah subkategori. - Mengedit
subkategori. - Menghapus subkategori. - Memindahkan subkategori ke
kategori utama lain.

Perubahan kategori harus tercermin pada filter Works di public website.

**Pending Decision:** Aturan ketika admin menghapus kategori/subkategori
yang masih digunakan oleh project, termasuk apakah project harus
dipindahkan atau admin harus memilih kategori pengganti.

### 6.5 Image Upload

-   Gambar diunggah langsung dari perangkat admin.
-   Format yang didukung: JPG, JPEG, PNG, WebP.
-   Ukuran maksimal: 10 MB per gambar.
-   Satu gambar utama untuk setiap project.
-   Sistem menolak format yang tidak didukung atau file lebih dari 10 MB
    dan menampilkan notifikasi.
-   Gambar pada grid boleh memiliki rasio berbeda.
-   Gambar di modal ditampilkan sesuai rasio aslinya tanpa crop.

### 6.6 Archive

-   Menampilkan project berstatus Archived.
-   Admin dapat memulihkan project dari Archive.
-   Project yang dipulihkan harus memiliki status yang dipilih secara
    jelas (misalnya Draft atau Published).

**Pending Decision:** Apakah pemulihan selalu mengembalikan status
sebelum diarsipkan atau admin harus memilih status baru.

### 6.7 Logout

Dialog konfirmasi:

**Judul:** Keluar dari Dashboard?\
**Pesan:** Apakah kamu yakin ingin keluar dari Dashboard Admin?\
**Tombol:** Batal dan Logout.

### 6.8 Profile Settings

Admin dapat mengubah: - Nama admin. - Email. - Foto profil. - Password.

Aturan: - Email baru harus diverifikasi. - Perubahan password memerlukan
password lama. - Perubahan email atau password dapat mengakhiri sesi
pada perangkat lain.

### 6.9 Device Management

Admin dapat melihat perangkat yang sedang atau pernah digunakan untuk
login, dengan informasi: - Nama perangkat. - Browser. - Sistem
operasi. - IP. - Perkiraan lokasi, jika tersedia. - Waktu login
terakhir. - Status aktif atau tidak aktif.

Aksi: - Logout dari satu perangkat. - Logout dari semua perangkat lain.

### 6.10 View Portfolio

Menu View Portfolio mengarahkan admin ke public website.

## 7. Authentication dan Security

### 7.1 Login

-   Hanya satu akun admin.
-   Login menggunakan email dan password.
-   Tidak ada registrasi pengunjung.
-   Tersedia Remember Me.
-   Sesi Remember Me berlaku maksimal 30 hari.

### 7.2 OTP

-   OTP diperlukan pada proses login baru.
-   OTP tidak perlu diminta ulang selama sesi Remember Me yang masih
    valid.
-   Masa berlaku OTP: 2 menit.
-   Maksimal 5 percobaan untuk satu OTP.
-   Maksimal 3 permintaan OTP dalam 10 menit.

### 7.3 Forgot Password

-   Reset password dilakukan melalui tautan email.
-   Tautan memiliki batas waktu.
-   Tautan hanya dapat digunakan satu kali.

### 7.4 Notifikasi Keamanan

Login berhasil: - Kirim email setiap kali login berhasil. - Informasi
meliputi tanggal/waktu, perangkat/browser, dan perkiraan lokasi IP jika
tersedia.

Login gagal: - Kirim notifikasi setelah tiga kegagalan login
berturut-turut. - Sertakan waktu, perangkat/browser, dan informasi lain
jika tersedia. - Hitungan kegagalan direset setelah login berhasil.

Account lock: - Akun dikunci selama 15 menit setelah lima kegagalan
login. - Admin menerima notifikasi email. - Terapkan juga pembatasan
percobaan berdasarkan IP.

Logout: - Tidak perlu mengirim email notifikasi logout.

### 7.5 Catatan Keamanan Implementasi

Autentikasi (registrasi, login, session, OTP, dan manajemen sesi)
menggunakan Supabase Auth sesuai keputusan teknologi pada bagian 10.
Prisma tidak digunakan untuk mengelola tabel internal Supabase Auth.

Detail teknis seperti penyimpanan password, hashing, perlindungan
session/cookie, rate limiting, validasi OTP, dan invalidasi sesi harus
ditetapkan pada tahap technical planning. Implementasi harus mengikuti
praktik keamanan web yang layak dan tidak mengekspos kredensial atau
token rahasia ke sisi client.

## 8. Bahasa dan Internasionalisasi

Public website mendukung: - Bahasa Indonesia. - Bahasa Inggris.

Dashboard admin juga mendukung: - Bahasa Indonesia. - Bahasa Inggris.

Aturan bahasa public website: - Pengunjung pertama kali: ikuti bahasa
browser. - Browser berbahasa Indonesia: tampilkan Indonesia. - Browser
berbahasa Inggris: tampilkan English. - Bahasa browser selain keduanya:
default English. - Pilihan manual pengunjung disimpan dan menjadi
prioritas pada kunjungan berikutnya.

Semua teks public website harus diterjemahkan, termasuk: - Navbar. -
Judul dan deskripsi. - Tombol. - Informasi project. - Seluruh konten
halaman.

Preferensi bahasa dashboard disimpan agar pilihan terakhir digunakan
kembali.

## 9. UI/UX dan Visual Design

### 9.1 Arah Visual

-   Gaya utama: Clean & Elegant.
-   Area showcase karya: Colorful & Creative.
-   Latar utama: `#FFFFFF`.
-   Teks utama: `#191919`.
-   Teks sekunder: `#777777`.
-   Aksen: multicolor, digunakan secara terarah.
-   Hero: Typography Focus.
-   Animasi hero: Creative Motion.
-   Animasi keseluruhan: Balanced.

Prinsip visual: tampilan website tetap bersih dan minimal; warna dan
karakter visual terutama berasal dari karya yang ditampilkan.

### 9.2 Responsiveness

Website harus responsif pada: - Desktop. - Tablet. - Mobile.

Navigasi, grid karya, modal, dashboard, dan form admin harus tetap dapat
digunakan pada ukuran layar yang berbeda.

### 9.3 Aksesibilitas dan Usability

Persyaratan detail aksesibilitas belum dibahas. Pada implementasi,
kontrol interaktif harus memiliki label yang jelas, fokus keyboard yang
terlihat, kontras teks yang memadai, dan perilaku modal yang dapat
dioperasikan dengan keyboard.

## 10. Teknologi

### 10.1 Technology Stack

Teknologi yang telah disepakati: - Next.js - React - TypeScript -
Tailwind CSS - Database: Supabase PostgreSQL - ORM: Prisma ORM - Image
storage: Supabase Storage - Authentication: Supabase Auth - Email
provider: Resend - Hosting & deployment: Vercel - Monitoring: built-in
logging saja untuk tahap awal

### 10.2 Peran Prisma ORM dalam Arsitektur Aplikasi

1.  Prisma ORM digunakan sebagai ORM utama untuk mengelola dan melakukan
    operasi database aplikasi.
2.  Supabase PostgreSQL tetap menjadi database utama.
3.  Prisma Schema (`schema.prisma`) digunakan untuk mendefinisikan
    model, field, relasi, dan struktur database aplikasi.
4.  Prisma Client digunakan untuk operasi database dari sisi server
    Next.js.
5.  Gunakan Prisma Migrate untuk mengelola perubahan struktur database.
6.  Supabase Auth tetap digunakan untuk registrasi, login, session, dan
    autentikasi pengguna.
7.  Jangan menggunakan Prisma untuk mengelola tabel internal Supabase
    Auth.
8.  Supabase Storage tetap digunakan untuk menyimpan gambar dan file
    proyek.
9.  Resend tetap digunakan untuk kebutuhan pengiriman email.

### 10.3 Konfigurasi Database dan Koneksi Prisma

1.  Konfigurasi koneksi database memperhatikan perbedaan koneksi pooled
    untuk runtime aplikasi dan direct connection untuk kebutuhan
    migrasi Prisma jika diperlukan.
2.  Integrasi Prisma harus kompatibel dengan Next.js dan deployment
    Vercel.
3.  Prisma Client harus dibuat dan digunakan secara efisien, termasuk
    menghindari pembuatan banyak instance Prisma Client selama
    development.

### 10.4 Environment Variables

Kebutuhan environment variables (tanpa menuliskan nilai rahasia atau
kredensial dalam dokumen ini):

-   `DATABASE_URL`: koneksi pooled Supabase PostgreSQL untuk runtime
    aplikasi.
-   `DIRECT_URL`: koneksi direct ke Supabase PostgreSQL untuk kebutuhan
    Prisma Migrate.
-   `SUPABASE_URL` dan `SUPABASE_ANON_KEY` (serta key service yang
    diperlukan server-side): konfigurasi Supabase Auth dan Supabase
    Storage.
-   `RESEND_API_KEY`: konfigurasi pengiriman email melalui Resend.

Seluruh nilai secret hanya disimpan di environment variables pada
lingkungan development dan deployment, tidak pernah dikodekan ke dalam
repository.

### 10.5 Catatan Teknologi Lainnya

Detail konfigurasi tambahan (strategi optimasi gambar, strategi session
Supabase Auth, dan device management) ditentukan pada technical
planning sebelum development fitur terkait dimulai.

## 11. SEO, Analytics, dan Monitoring

### SEO

SEO lanjutan ditunda dan bukan prioritas versi awal. Kebutuhan metadata
dasar untuk judul halaman dan tampilan link dapat ditentukan saat
implementasi, tanpa menganggap fitur SEO lanjutan telah disetujui.

### Analytics

Tidak ada fitur analytics pengunjung pada versi ini. Sistem tidak perlu
menyediakan: - Jumlah pengunjung. - Page views. - Project paling banyak
dilihat. - Negara/perangkat/sumber pengunjung.

### Error dan Monitoring

Untuk tahap awal, monitoring menggunakan built-in logging saja
(logging bawaan aplikasi dan platform deployment). Pelaporan error
terintegrasi tidak diadopsi pada versi ini; kebutuhan tambahan dapat
dipertimbangkan pada tahap berikutnya.

## 12. Non-Functional Requirements

1.  **Responsive:** seluruh halaman dapat digunakan di desktop, tablet,
    dan mobile.
2.  **Security:** dashboard hanya dapat diakses admin yang
    terautentikasi; endpoint pengelolaan data harus memvalidasi hak
    akses di server.
3.  **Data integrity:** perubahan project dan kategori harus tersimpan
    konsisten.
4.  **Usability:** alur pengelolaan project dan kategori harus mudah
    dipahami.
5.  **Localization:** konten antarmuka tersedia dalam bahasa Indonesia
    dan Inggris.
6.  **Performance:** gambar perlu dioptimalkan agar halaman tetap nyaman
    diakses; batas dan strategi optimasi teknis ditentukan saat
    technical planning.
7.  **Maintainability:** kategori/subkategori dan konten project
    dikelola secara dinamis, bukan daftar statis yang harus diubah lewat
    kode.
8.  **Reliability:** aksi penting seperti delete, publish, archive, dan
    perubahan akun harus memberikan umpan balik yang jelas.

## 13. Acceptance Criteria

### Public Website

-   [ ] Pengunjung dapat membuka Home, About, Works, dan Contact.
-   [ ] Navbar menampilkan tautan utama dan tombol Download CV.
-   [ ] Navbar tetap terlihat saat scroll dan beradaptasi di mobile.
-   [ ] Pengunjung dapat mengganti bahasa Indonesia/English.
-   [ ] Bahasa awal mengikuti aturan bahasa browser.
-   [ ] Halaman Works menampilkan hanya project Published.
-   [ ] Filter kategori utama dan subkategori berfungsi.
-   [ ] Project Featured ditampilkan lebih dahulu dan maksimal tiga.
-   [ ] Project non-featured diurutkan dari yang terbaru.
-   [ ] Klik project membuka modal berisi gambar, nama, kategori, dan
    deskripsi.
-   [ ] Gambar modal tidak terpotong.
-   [ ] Tidak ada fitur pencarian project berdasarkan nama.
-   [ ] Footer menampilkan navigasi, identitas, tautan sosial, dan
    copyright.

### Admin Dashboard

-   [ ] Pengunjung tanpa autentikasi tidak dapat mengakses dashboard.
-   [ ] Admin dapat login dan logout.
-   [ ] Admin dapat membuat, melihat, mengedit, dan menghapus project.
-   [ ] Admin dapat mengunggah dan mengganti gambar sesuai batas format
    dan ukuran.
-   [ ] Admin dapat mengubah status Draft, Published, dan Archived.
-   [ ] Project Draft dan Archived tidak tampil di public website.
-   [ ] Admin dapat memulihkan project dari Archive.
-   [ ] Admin dapat mengelola kategori dan subkategori.
-   [ ] Admin tidak dapat menetapkan lebih dari tiga project Featured.
-   [ ] Statistik dashboard diperbarui sesuai data project.
-   [ ] Tema dan bahasa dashboard tersimpan.
-   [ ] Dialog konfirmasi muncul sebelum logout dan penghapusan project.
-   [ ] Admin dapat mengelola profil dan perangkat sesuai hak akses.

### Authentication & Security

-   [ ] Login memerlukan email dan password.
-   [ ] Login baru menjalankan verifikasi OTP.
-   [ ] OTP kedaluwarsa setelah 2 menit.
-   [ ] Batas percobaan dan permintaan OTP diterapkan.
-   [ ] Remember Me berlaku maksimal 30 hari.
-   [ ] Reset password menggunakan tautan email yang kedaluwarsa dan
    sekali pakai.
-   [ ] Notifikasi login berhasil dan kondisi login gagal dikirim sesuai
    aturan.
-   [ ] Lima kegagalan login memicu penguncian 15 menit.
-   [ ] Admin dapat logout dari satu perangkat atau semua perangkat
    lain.

## 14. Pending Decisions

Hal-hal berikut belum ditetapkan dan tidak boleh dianggap sebagai
keputusan final:

### Konten dan Profil

-   Apakah Education dan Experience ditampilkan di About.
-   Daftar final Skills.
-   Daftar final Tools & Technologies.
-   Teks perkenalan dan deskripsi setiap bagian.
-   Tagline footer.
-   Email, WhatsApp, Instagram, GitHub, LinkedIn.
-   File CV final.
-   Foto portrait final.

### Fitur dan Perilaku

-   Detail halaman 404.
-   Perilaku ketika kategori yang masih dipakai project dihapus.
-   Perilaku status project setelah dipulihkan dari Archive.
-   Detail layout dan alur setiap halaman dashboard.
-   Detail notifikasi sukses/gagal untuk seluruh aksi admin.

### Teknologi

-   Strategi optimasi gambar dan performa.
-   Detail konfigurasi session dan device management berbasis Supabase
    Auth pada technical planning.

> Catatan: Database (Supabase PostgreSQL), ORM (Prisma ORM), image
> storage (Supabase Storage), authentication (Supabase Auth), email
> provider (Resend), hosting/deployment (Vercel), dan monitoring
> (built-in logging) telah diputuskan dan terdokumentasi pada bagian
> 10. Keputusan tersebut bukan lagi pending decision.

### SEO

-   SEO lanjutan ditunda untuk tahap berikutnya.

## 15. Asumsi dan Catatan

1.  Website merupakan portofolio pribadi, bukan platform multi-user.
2.  Hanya ada satu akun admin pada versi yang direncanakan.
3.  Pengunjung tidak memiliki akun.
4.  Konten profil dan sebagian besar konten statis diubah melalui kode,
    bukan dashboard.
5.  Hanya project yang Published yang terlihat publik.
6.  Detail implementasi teknis belum dianggap final hanya karena
    framework utama sudah dipilih.
7.  PRD ini merupakan draft kebutuhan produk berdasarkan hasil
    brainstorming; perubahan dapat dilakukan setelah review.

## 16. Tahapan Berikutnya

1.  Review dan setujui PRD.
2.  Putuskan item Pending Decisions yang diperlukan untuk versi pertama.
3.  Buat technical planning: arsitektur aplikasi, rancangan Prisma
    Schema untuk Supabase PostgreSQL (termasuk konfigurasi koneksi
    pooled dan direct), autentikasi Supabase Auth, penyimpanan gambar
    Supabase Storage, alur email Resend, session, serta deployment
    Vercel.
4.  Buat struktur database melalui Prisma Schema dan rancangan
    API/server actions; konfigurasi Prisma (schema, client, dan
    migrate) diselesaikan sebelum development fitur yang membutuhkan
    database dimulai.
5.  Buat wireframe dan desain UI halaman public serta dashboard.
6.  Implementasi bertahap berdasarkan prioritas.
7.  Pengujian acceptance criteria sebelum deployment.

------------------------------------------------------------------------

**Akhir Dokumen --- PRD Personal Portfolio Hanif Abqari (Draft v1.1)**
