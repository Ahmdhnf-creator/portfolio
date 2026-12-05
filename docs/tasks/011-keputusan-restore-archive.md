# Task 011 — Keputusan: Status Project Setelah Dipulihkan dari Archive

- **Fase:** 0. Technical Planning
- **Bergantung pada:** 002
- **Spesifikasi PRD:** §6.6 Pending Decision; §14 Fitur dan Perilaku

## Tujuan

Menetapkan apakah restore dari Archive **selalu mengembalikan status
sebelum diarsipkan** atau **admin memilih status baru** (PRD §6.6 sudah
mengarah admin memilih; pending detailnya).

## Persyaratan & aturan dari PRD

- Project yang dipulihkan harus memiliki status jelas (mis. Draft/Published).
- Tidak menambah status baru di luar Draft/Published/Archived (Deleted permanen).

## Kriteria penyelesaian

- [x] Aturan restore final ditetapkan. (Ruling di bawah.)
- [x] Konsekuensi data (perlu field simpan status sebelum archive?) dicatat
      untuk skema Prisma (task 016/035).
- [x] Keputusan dicatat; siap dikonsumsi task 089.

## Keputusan (Ruling)

**Admin memilih status baru saat restore.** Saat memulihkan project dari
Archive, admin **memilih Draft atau Published** secara eksplisit (§6.6
"status yang dipilih secara jelas"). **Tidak** otomatis mengembalikan
status sebelum diarsipkan, **tidak** otomatis Published diam-diam, **tidak**
menambah status baru. Default aman = **Draft**.

- Hanya Draft/Published target restore; keluar dari Archived.
- Visibility public mengikuti status baru (Published→tampil; Draft→hidden).
- Revalidate (task 042) + feedback (task 074).

## Konsekuensi skema Prisma

- **Tidak perlu field "status sebelum archive".** Status enum saja
  (Draft/Published/Archived). Tidak menambah kolom; task 016/035 konsisten.

## Ruling (executing-plans)

PRD §6.6 sudah mengarah admin memilih + pending detail; ruling memilih
**admin memilih status baru (Draft/Published, default Draft), tidak
menyimpan status sebelum archive** — paling sederhana & aman. **Biaya
jika salah:** pemilik menginginkan auto-restore status lama; perlu field
tambahan `preArchiveStatus`, mudah ditambah tanpa mengubah spesifikasi.

## Verifikasi

Skenario restore terdokumentasi + hasil status akhir eksplisit.
