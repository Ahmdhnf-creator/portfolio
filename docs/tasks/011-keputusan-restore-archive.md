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

- [ ] Aturan restore final ditetapkan.
- [ ] Konsekuensi data (perlu field simpan status sebelum archive?) dicatat
      untuk skema Prisma (task 016/035).
- [ ] Keputusan dicatat; siap dikonsumsi task 089.

## Verifikasi

Skenario restore terdokumentasi + hasil status akhir eksplisit.
