# Session 06 — Frontend Developer (Side 2: Dashboard Tim PR)

- **Pengembang:** Lutfiatul Munawarah & Venedicta Pheeby S.
- **Ruang Lingkup:** Side 2 — Gerbang Akses Internal Tim PR (`/pr/login`), Dashboard Antrean PR Terpusat (`/pr`), Slide-over Drawer Triage & Update (`F5`, `F6`, `F8`), serta Halaman Statistik Bulanan & Outbox Notifikasi Email (`/pr/statistik`).
- **Status:** Selesai

---

## Deliverable yang Dibuat

### 1. Halaman Aplikasi (`web/src/app/pr/**`)
1. `web/src/app/pr/login/page.tsx` — Gerbang Akses Internal Tim PR dengan 2 tab autentikasi (`Kode Akses Internal` & `Akun Email PR`), kotak petunjuk `DUMMY_PR_CREDENTIALS`, tombol `Isi Kredensial Demo`, validasi & error inline, loading state, pengecekan sesi otomatis, dan redirect ke `/pr`.
2. `web/src/app/pr/page.tsx` — Dashboard Antrean PR Terpusat (`F4`, `F5`, `F6`, `F8`) dengan session guard `GET /api/auth/me`, header operasional (`lastSyncedAt`, badge mode dummy, tombol `Muat Ulang` `refresh=1`, `Unduh XLSX Master (.xlsx)`, tautan `Statistik & Email Log`), banner konfirmasi update + info notifikasi email F9, 5 kartu ringkasan status interaktif, toolbar filter `F8`, tabel antrean terpusat, dan drawer triage.
3. `web/src/app/pr/statistik/page.tsx` — Halaman Statistik Bulanan PR (`F10`) & Log Notifikasi Email Otomatis (`F9`) dengan session guard, fetch paralel `/api/stats` & `/api/notifications`, tombol muat ulang, unduh `.xlsx`, 4 kartu KPI target PRD, grafik batang pure Tailwind/CSS, serta panel outbox email.

### 2. Komponen & Utilitas Modular (`web/src/components/pr/*`)
4. `web/src/components/pr/pr-helpers.ts` — Helper validasi URL Google Drive (`isValidGoogleDriveUrl`), generator tautan demo (`buildDemoGdriveUrl`), pengurutan antrean deadline terdekat (`sortPrQueue`), counter status, dan format tautan WhatsApp.
5. `web/src/components/pr/StatusSummaryCards.tsx` — 5 kartu ringkasan status interaktif dengan `tabular-nums` dan perilaku toggle filter cepat.
6. `web/src/components/pr/QueueFilterBar.tsx` — Toolbar filter `F8` (pencarian, Divisi, Status, PIC Desainer + `Belum Ditugaskan`, Tenggat `Semua Tenggat` / `Mendesak <= 3 Hari` / `7 Hari Ke Depan`, Reset Filter).
7. `web/src/components/pr/RequestQueueTable.tsx` — Tabel antrean `F4` (desktop tabel berdensitas tinggi + mobile responsive cards) lengkap dengan state `loading`, `empty`, dan `error`.
8. `web/src/components/pr/RequestTriageDrawer.tsx` — Slide-over drawer `F5`/`F6`/`F8` menampilkan detail brief utuh, kontak WA & Email internal PR, riwayat timestamp, ubah status cepat, dropdown PIC, validasi wajib catatan revisi (`Perlu Revisi Brief`), validasi wajib URL Google Drive (`Selesai`), tombol `Isi Contoh Link GDrive`, dan sinkronisasi langsung ke daftar antrean.
9. `web/src/components/pr/StatsKpiGrid.tsx` — 4 kartu KPI utama (`F10` & PRD Bagian 5) dengan indikator pemenuhan target.
10. `web/src/components/pr/StatsBarCharts.tsx` — Distribusi 5 status + grafik batang murni Tailwind/CSS untuk Total Request per Divisi dan Beban Kerja per PIC Desainer PR.
11. `web/src/components/pr/EmailOutboxPanel.tsx` — Panel Outbox Notifikasi Email Otomatis (`F9`) dengan filter pemicu (`Semua`, `Diterima (ACC)`, `Selesai`).
12. `web/src/components/pr/index.ts` — Barrel export modul `components/pr`.

### 3. Dokumentasi
13. `roles/04-developer/04-dokumentasi-frontend-dashboard-pr.md` — Dokumentasi arsitektur, token FigCraft, kontrak integrasi API/shared UI, aturan validasi, dan audit kualitas UI.
14. `sessions/session-06-dev-frontend-pr/SESSION_SUMMARY.md` — Ringkasan deliverable sesi ini.

---

## Catatan Verifikasi & Integrasi
- Seluruh halaman Side 2 mengimpor komponen bersama dari `@/components/shared` sesuai kontrak terkunci `web/src/types/ui.ts` dan tipe data `web/src/types/reqpr.ts`.
- Tidak ada file di luar batas kepemilikan Sesi 06 yang diubah.
