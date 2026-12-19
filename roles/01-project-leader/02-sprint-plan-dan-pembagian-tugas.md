# Sprint Plan, Prioritas Backlog, dan Pembagian Tugas Tim (9 Anggota)

- **Proyek:** ReqPR - WEB (Cluster 1: PR: Request Publikasi yang Tercecer)
- **Role & PIC:** Project Leader (Albertus Kevin Tandiono)
- **Horizon Eksekusi:** 2 Sprint Terstruktur (Sprint 1: P0 MVP; Sprint 2: P1, P2, QA & Go-Live)
- **Acuan Kontrak:** `01-keputusan-5-ambiguitas-prd.md`, `web/src/types/reqpr.ts`, `web/src/lib/constants.ts`

---

## 1. Tujuan Rilis & Batasan Ruang Lingkup

### Tujuan Terukur Proyek
Menghilangkan permintaan publikasi yang tercecer di chat WhatsApp melalui satu portal pengajuan terstandar, penyimpanan master terpusat, antrean triage internal PR, dan pelacakan publik tanpa login.

Target KPI operasional yang dipantau melalui fitur statistik bulanan (`F10` / `MonthlyStatsResponse`):
- **Adopsi Kanal Web (`webAdoptionRatePct`):** minimal 80% permintaan masuk melalui `ReqPR - WEB` (atau `GForm Terintegrasi`) pada bulan pertama pasca Go-Live.
- **Kecepatan Triage (`medianTriageHours`):** median waktu respon ACC maksimal 12 jam kerja (mengacu pada `SLA_RULES`).
- **Kepatuhan Tautan Hasil Drive (`completedWithValidGdrivePct`):** 100% tiket berstatus `Selesai` wajib memiliki `gdriveResultUrl` Google Drive yang valid.
- **Kebocoran Data Pribadi di Portal Publik (`F7`):** 0 paparan `requesterContact` (nomor WA) maupun `requesterEmail` pada UI dan payload API publik.

### Explicit Out-of-Scope (Non-Goals Terkunci)
Item berikut **tidak dikerjakan** pada Sprint 1 maupun Sprint 2. Permintaan tambahan terkait fitur ini ditolak sampai evaluasi pasca-rilis selesai:
- **`F11` — Sistem Login & Registrasi Akun Pemohon:** Pemohon lintas divisi tidak membuat akun untuk mengajukan brief (`F2`) atau mengecek status (`F7`). Penambahan gerbang login bagi pemohon akan memperlambat adopsi dan mendorong pengguna kembali ke chat WhatsApp.
- **`F12` — Upload File Biner Aset & Editor Desain In-App:** Server web tidak menerima unggahan berkas berat (PNG/PSD/AI/PDF) dan tidak menyediakan editor desain. Penyimpanan aset mentah serta hasil final tetap memanfaatkan Google Drive via tautan URL (`assetDriveUrl`, `gdriveResultUrl`), sementara produksi desain tetap dilakukan di Figma/Canva.
- **Otomasi Bot WhatsApp Berbayar & Multi-Role RBAC:** Notifikasi terbatas pada email (`F9`); autentikasi internal cukup satu peran `Tim PR`.

---

## 2. Peta Sprint & Backlog Prioritas

Asumsi kapasitas: tim bekerja dalam 2 sprint berurutan (masing-masing berdurasi 1 minggu / 5 hari kerja efektif, atau disesuaikan dengan jadwal akademik Cluster 1 dengan alokasi buffer 20% untuk review kode dan perbaikan bug).

### Sprint 1: P0 MVP (`F1`–`F6` + Auth Internal PR)

**Sprint 1 Goal:** Menyelesaikan seluruh jalur kritis end-to-end mulai dari pengajuan brief terstandar (`F1`–`F2`), penyimpanan terpusat ber-ID stabil (`F3`), login internal PR (`Auth`), sampai triage status dan penyerahan tautan Google Drive (`F4`–`F6`) pada mode penyimpanan `dummy` lokal.

| ID | Prioritas | Fitur / Slice Pekerjaan | Estimasi | Dependensi | PIC Utama | Pendukung |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `SA-01` | Enabler P0 | Spesifikasi skema `XLSX Master` (20 kolom), kontrak API `F1`–`F10`, state machine 5 status, dan aturan privasi `F7` | 2 hari | Keputusan PL (`01`) | Christian Immanuel Valerio | Dewi Salsabila Ramadhani |
| `SA-02` | Enabler P0 | Alur proses bisnis (As-Is vs To-Be), spesifikasi SLA (`H-5`/`H-7`/`H-10`), skenario `Perlu Revisi Brief`, dan rumus KPI `F10` | 2 hari | Keputusan PL (`01`) | Dewi Salsabila Ramadhani | Christian Immanuel Valerio |
| `UX-01` | Enabler P0 | Wireframe & spesifikasi UI Portal Publik (`F1`, `F2`, `F7`) untuk viewport `360px` dan `1280px` | 2 hari | `SA-02` | I Putu Agus Nanda Pratama | Rifqi Setya Perdana |
| `UX-02` | Enabler P0 | Design system (kontras WCAG 2.2 AA) & spesifikasi UI Internal PR (`Auth`, `F4`, `F5`, `F6`, `F8`, `F9`, `F10`) | 2 hari | `SA-01` | Rifqi Setya Perdana | I Putu Agus Nanda Pratama |
| `F3` | P0 | Layer Storage Adapter (`web/data/reqpr-master.json` + kesiapan Google Sheets `Responses_Master`) & generator `REQ-YYYYMM-NNN` | 1.5 hari | `SA-01` | Venedicta Pheeby S. | Christian Immanuel Valerio |
| `AUTH` | P0 | Login internal PR via signed HMAC cookie (`REQPR_PR_ACCESS_CODE` atau `REQPR_PR_EMAIL`/`PASSWORD`) + proteksi middleware/API | 1 hari | `SA-01` | Venedicta Pheeby S. | Lutfiatul Munawarah |
| `F1` | P0 | Halaman Beranda Portal (`/`) berisi panduan SLA (`SLA_RULES`), ringkasan alur, dan CTA ke Form Pengajuan & Cek Status | 1 hari | `UX-01` | Lutfiatul Munawarah | I Putu Agus Nanda Pratama |
| `F2` | P0 | Form Pengajuan Brief Terstandar (`/request`), validasi client/server, dukungan tautan `NEXT_PUBLIC_GFORM_URL`, dan konfirmasi `ticketId` | 1.5 hari | `UX-01`, `F3` | Lutfiatul Munawarah | Venedicta Pheeby S. |
| `F4` | P0 | Halaman Login PR (`/pr/login`) & Dashboard Antrean Internal (`/pr/dashboard`) dengan sortir tenggat dan badge urgensi (`getDeadlineBadge`) | 1.5 hari | `UX-02`, `AUTH`, `F3` | Lutfiatul Munawarah | Venedicta Pheeby S. |
| `F5` | P0 | Panel Detail Brief & Triage (`PATCH /api/requests/[ticketId]`): update 5 status sesuai matriks, wajib `prNotes` saat revisi, penugasan `picDesigner` | 1.5 hari | `AUTH`, `F3`, `F4` | Venedicta Pheeby S. | Lutfiatul Munawarah |
| `F6` | P0 | Input & validasi URL hasil Google Drive (`gdriveResultUrl`) wajib saat transisi ke `Selesai` + pencatatan `completedAt` | 1 hari | `F5` | Venedicta Pheeby S. | Lutfiatul Munawarah |
| `QA-01` | Enabler P0 | Penyusunan Test Plan, matriks test case `F1`–`F10`, dan smoke test jalur inti Sprint 1 | 1.5 hari | `SA-01`, `SA-02` | Marissa Davina Cahyono | Daniel Christofer |

**Checkpoint Akhir Sprint 1:** Demo internal end-to-end (`F1` -> `F2` -> `F3` -> `AUTH` -> `F4` -> `F5` -> `F6`), `npm run typecheck` lulus, dan unit test adapter penyimpanan + auth hijau.

---

### Sprint 2: P1 (`F7`–`F8`), P2 (`F9`–`F10`), QA Penuh & Go-Live

**Sprint 2 Goal:** Mengirimkan fitur transparansi publik bebas kebocoran PII (`F7`), filter & ekspor `.xlsx` (`F8`), notifikasi email otomatis (`F9`), dashboard statistik KPI bulanan (`F10`), serta menuntaskan verifikasi QA lintas perangkat, aksesibilitas WCAG 2.2 AA, dan paket Go-Live.

| ID | Prioritas | Fitur / Slice Pekerjaan | Estimasi | Dependensi | PIC Utama | Pendukung |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `F7` | P1 | Halaman Cek Status Antrean Publik Tanpa Login (`/status`) & API `GET /api/public/requests` dengan sanitasi ketat `PublicDesignRequest` (hapus WA & email) | 1.5 hari | `UX-01`, `F3`, `F5` | Lutfiatul Munawarah | Venedicta Pheeby S. |
| `F8` | P1 | Filter multi-kriteria (status, divisi, PIC, kata kunci) di Dashboard PR & ekspor rekap `XLSX Master` ke berkas `.xlsx` (`GET /api/export`) | 1.5 hari | `F4`, `F3` | Venedicta Pheeby S. | Lutfiatul Munawarah |
| `F9` | P2 | Pemicu notifikasi email otomatis saat status berubah ke `Diterima (ACC)` atau `Selesai` (`EmailNotificationLog`, mode `DUMMY_LOG` + kesiapan `SMTP_READY`) & tampilan log di panel PR | 1.5 hari | `F5`, `F6` | Venedicta Pheeby S. | Lutfiatul Munawarah |
| `F10` | P2 | Endpoint & halaman Statistik Bulanan (`GET /api/stats`, `/pr/stats` atau tab KPI): adopsi web, median triage, kepatuhan Drive, on-time rate, rekap divisi & beban PIC | 1.5 hari | `SA-02`, `UX-02`, `F3` | Lutfiatul Munawarah | Venedicta Pheeby S. |
| `QA-02` | Gate P0 | Pengujian fungsional penuh `F1`–`F10`, audit privasi `F7` (DOM + Network JSON), audit WCAG 2.2 AA, dan uji responsif `360px` & `1280px` | 2 hari | `F7`–`F10` | Marissa Davina Cahyono | Daniel Christofer |
| `QA-03` | Gate P0 | Uji negatif & edge case (transisi ilegal, URL non-Drive, race condition ID tiket, proteksi header `.xlsx`) + verifikasi perbaikan bug | 1.5 hari | `F7`–`F10` | Daniel Christofer | Marissa Davina Cahyono |
| `DOC-01` | Release | Panduan pengguna Pemohon & Tim PR, SOP transisi "No Ticket, No Design" dari chat WA, dan panduan konfigurasi migrasi `.env` ke Google Sheets | 1.5 hari | `F1`–`F10` | Daniel Christofer | Albertus Kevin Tandiono |
| `REL-01` | Release | Review DoD final, rotasi secret `.env` production, sign-off rilis Go-Live, dan sosialisasi ke koordinator divisi | 1 hari | `QA-02`, `QA-03`, `DOC-01` | Albertus Kevin Tandiono | Seluruh Tim |

---

## 3. Matriks Pembagian Tugas Spesifik 9 Anggota Kelompok

| No | Nama Anggota | Role | Fokus Sprint 1 | Fokus Sprint 2 | Kepemilikan Direktori / Artefak Utama |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | **Christian Immanuel Valerio** | System Analyst | Skema 20 kolom `XLSX Master` / Google Sheets, kontrak endpoint API (`F1`–`F10`), state machine 5 status, aturan sanitasi `PublicDesignRequest` | Verifikasi kesesuaian kontrak API saat integrasi `F7`–`F10`, review dokumen migrasi Google Sheets | `roles/02-system-analyst/` (arsitektur data & spesifikasi API) |
| 2 | **Dewi Salsabila Ramadhani** | System Analyst | Pemodelan alur proses bisnis As-Is/To-Be, detail kebutuhan fungsional `F1`–`F10`, aturan SLA, alur `Perlu Revisi Brief`, spesifikasi rumus KPI `F10` | Validasi akurasi kalkulasi statistik `F10` terhadap `seed.json`, review kesesuaian SOP operasional | `roles/02-system-analyst/` (business flow, SRS & rumus KPI) |
| 3 | **Albertus Kevin Tandiono** | Project Leader | Penguncian 5 ambiguitas PRD, penyusunan Sprint Plan, Risk Register, DoR/DoD, orkestrasi dependensi antar-role, penjagaan batas scope (`F11`–`F12` ditolak) | Monitoring progres & risiko harian, penanganan bug blocker lintas role, sign-off DoD final, koordinasi Go-Live & sosialisasi kebijakan | `roles/01-project-leader/`, `sessions/session-01-project-leader/` |
| 4 | **Marissa Davina Cahyono** | QA & Documentation | Penyusunan Test Plan & matriks test case (`F1`–`F10`), definisi kriteria lolos audit privasi `F7` & WCAG 2.2 AA, smoke test MVP Sprint 1 | Eksekusi test suite penuh `F1`–`F10`, audit 0 kebocoran PII `F7`, verifikasi kontras & keyboard WCAG 2.2 AA, uji lintas perangkat `360px` & `1280px` | `roles/05-qa-documentation/` (test plan, audit privasi/a11y/responsif, laporan bug) |
| 5 | **I Putu Agus Nanda Pratama** | UI/UX | Arsitektur informasi, wireframe & hi-fi Portal Publik (`F1` Beranda/SLA, `F2` Form Brief, `F7` Cek Status Publik) di `360px` & `1280px` | Design review implementasi frontend Portal Publik (`F1`, `F2`, `F7`), pemeriksaan konsistensi state loading/empty/error & microcopy revisi | `roles/03-ui-ux/` (spesifikasi & desain Portal Publik) |
| 6 | **Venedicta Pheeby S.** | Developer | Backend & Data Layer: Storage adapter `F3`, generator `REQ-YYYYMM-NNN`, signed HMAC Auth, API CRUD & validasi transisi `F5`–`F6`, unit test Vitest | API publik tersanitasi `F7`, filter & ekspor `.xlsx` `F8`, log notifikasi email `F9`, kalkulasi KPI `F10`, perbaikan bug backend hasil QA | `web/src/lib/`, `web/src/app/api/`, `web/tests/`, `roles/04-developer/` |
| 7 | **Rifqi Setya Perdana** | UI/UX | Design system & token visual (`#F8F7F4`, `#1D4ED8`, status badge kontras >= 4.5:1), wireframe & hi-fi Login PR + Dashboard Internal (`F4`–`F6`, `F8`–`F10`) | Design review implementasi Dashboard PR (`F4`–`F6`, `F8`–`F10`), verifikasi kepadatan tabel desktop `1280px` dan fallback kartu mobile `360px` | `roles/03-ui-ux/` (design system & desain Dashboard PR) |
| 8 | **Daniel Christofer** | QA & Documentation | Penyusunan skenario pengujian negatif/edge case, kerangka dokumentasi SOP operasional & panduan pengguna | Eksekusi uji negatif/edge case (URL ilegal, transisi ditolak, duplikasi tiket, keutuhan `.xlsx`), penyusunan User Guide, SOP migrasi WA, dan laporan UAT | `roles/05-qa-documentation/` (edge-case report, user guide, SOP Go-Live) |
| 9 | **Lutfiatul Munawarah** | Developer | Komponen UI bersama (`Navbar`, `StatusBadge`, `EmptyState`, `ErrorState`, `Skeleton`), halaman Portal Publik (`F1`, `F2`), halaman Login PR & Dashboard Antrean (`F4`) | Halaman Cek Status Publik (`F7`), integrasi panel triage & link Drive (`F5`–`F6`), kontrol filter & tombol ekspor (`F8`), tampilan log email (`F9`) & halaman KPI (`F10`), perbaikan bug UI/a11y | `web/src/components/`, `web/src/app/`, `roles/04-developer/` |

---

## 4. Jalur Kritis (Critical Path) & Aturan Sinkronisasi

Urutan ketergantungan utama yang tidak boleh terlambat agar rilis tidak mundur:

```text
Session 00 (Foundation & Types)
  -> Session 01 (Keputusan PL: 5 Ambiguitas, Sprint Plan, DoR/DoD)
    -> [Paralel] Session 02 (SA: Kontrak API & Skema) + Session 03 (UI/UX: Wireframe & Token)
      -> Session 04 (Dev Backend: F3 Storage Adapter, Auth HMAC, API F2/F5/F6/F7/F8/F9/F10)
        -> [Paralel] Session 05 (Dev Frontend Portal: F1, F2, F7) + Session 06 (Dev Frontend PR: Auth, F4-F6, F8-F10)
          -> Session 07 (QA & Docs: Audit F7 PII, WCAG 2.2 AA, 360px/1280px, UAT & SOP)
            -> Go-Live Sign-Off
```

### Aturan Eskalasi & Kendali Perubahan
1. **Perubahan Kontrak Data (`web/src/types/reqpr.ts`):** Tidak ada anggota yang boleh menambah, mengganti nama, atau menghapus properti pada `DesignRequest`, `PublicDesignRequest`, atau `RequestStatus` tanpa persetujuan tertulis Project Leader dan sinkronisasi dengan System Analyst serta kedua Developer.
2. **Batas Blocker:** Apabila dependensi antar-role menghambat pekerjaan lebih dari 4 jam kerja (contoh: spesifikasi endpoint belum final saat developer siap coding), pemilik tugas wajib melapor ke Project Leader untuk penetapan mock/kontrak sementara.
3. **Pengendalian Scope:** Setiap permintaan fitur baru yang masuk di tengah sprint dicatat di daftar backlog pasca-rilis (v1.1) dan tidak dimasukkan ke sprint aktif tanpa memotong item berestimasi setara.
