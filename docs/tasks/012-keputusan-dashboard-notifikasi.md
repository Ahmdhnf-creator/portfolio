# Task 012 — Keputusan: Layout/Urutan Dashboard + Pola Notifikasi Admin

- **Fase:** 0. Technical Planning
- **Bergantung pada:** 002
- **Spesifikasi PRD:** §14 "Detail layout dan alur setiap halaman dashboard"; §14 "Detail notifikasi sukses/gagal"; §9.3

## Tujuan

Menetapkan detail layout & urutan tiap halaman dashboard (di luar sidebar
§4.2) dan pola notifikasi sukses/gagal untuk seluruh aksi admin.

## Persyaratan & aturan dari PRD

- Navigasi admin **sidebar saja**, tanpa top navbar; menu order & logout
  bawah sesuai §4.2 tetap.
- Aksi penting (delete, publish, archive, perubahan akun) memberi umpan
  balik jelas (§12.8).
- Tidak menambah menu baru.

## Kriteria penyelesaian

- [x] Layout/urutan tiap halaman dashboard ditetapkan (mengacu wireframe task 017).
- [x] Pola notifikasi (toast/inline, wording id/en, durasi) ditetapkan.
- [x] Keputusan dicatat; siap dikonsumsi task 074, 090, 092.

## Keputusan (Ruling)

### Layout/urutan dashboard (sidebar saja §4.2; tidak menambah menu)

Sidebar **§4.2**: **Dashboard, Projects, Categories, Archive, View
Portfolio, Logout**; Logout bawah; tidak top navbar. Layout responsif
(desktop/tablet/mobile). Urutan konten konten per halaman (detail wireframe
task 017; tidak mengubah spesifikasi PRD):

- **Dashboard:** statistik (Total/Published/Draft/Archived) + Recent Projects (§6.1).
- **Projects:** header + aksi Create + daftar; detail/edit; tidak ada search.
- **Categories:** kategori utama + subkategori; aksi CRUD + pindah (task 084–087).
- **Archive:** daftar Archived + restore (task 088–089).
- **Settings/profil & device:** dalam halaman sesuai wireframe; **tidak
  menambah menu baru** di luar §4.2 (profil/device di area akun dalam
  sidebar area sesuai desain task 017; tidak membuat menu baru PRD).
- **View Portfolio:** tautan ke public website (§6.10).

### Pola notifikasi sukses/gagal (semua aksi admin; §12.8; task 074)

- **Toast** ringan untuk sukses; **toast error** + pesan untuk gagal;
  **inline field error** untuk validasi form; **dialog konfirmasi**
  (task 026) untuk aksi destruktif (delete/logout) dengan kata PRD persis.
- Aksi penting (**delete, publish, archive, restore, perubahan akun**)
  memberi **umpan balik jelas** (§12.8); tidak diam.
- **wording id + en**; tidak bocor info sensitif; tidak menambah notifikasi
  lain. Durasi toast konkret diatur task 074 (ditandai, bukan diarang).
- **tidak** mengubah kata dialog PRD §6.3/§6.7.

## Ruling (executing-plans)

PRD §4.2 menetapkan sidebar + menu; layout/notifikasi detail pending.
Ruling memilih layout konvensional + pola notifikasi di atas **tanpa
menambah menu/fitur**; konkret visual di wireframe task 017. **Biaya jika
salah:** pemilik menyesuaikan wireframe; tidak mematahkan §4.2.

## Verifikasi

Terdokumentasi; tidak menambah fitur di luar PRD.
