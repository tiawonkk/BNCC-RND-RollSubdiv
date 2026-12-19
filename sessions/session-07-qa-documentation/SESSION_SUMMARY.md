# Session 07 — QA & Documentation (Marissa Davina Cahyono & Daniel Christofer)

- **Role:** QA & Documentation
- **PIC:** Marissa Davina Cahyono & Daniel Christofer
- **Status:** Selesai (siap untuk eksekusi `npm test` dan `npm run typecheck` pada fase integrasi koordinator)
- **Acuan Kontrak:** `web/src/types/reqpr.ts`, `web/src/lib/constants.ts`, `web/data/seed.json`, `web/vitest.config.ts`, `roles/01-project-leader/*`, `roles/02-system-analyst/03-checklist-validasi-baseline-kpi.md`, serta kontrak backend `web/src/lib/{validation,auth,store,xlsx-export}.ts`

---

## Ringkasan Output Sesi 07

Sesi ini menuntaskan paket jaminan mutu, dokumentasi operasional Go-Live, materi presentasi, pemetaan lampiran PRD Bagian 13, serta automated test suite Vitest untuk **ReqPR - WEB (Cluster 1: PR: Request Publikasi yang Tercecer)**. Seluruh dokumen diselaraskan terhadap penomoran fitur baku (`F1`–`F10` & `Auth`), pemisahan bukti epistemik (hipotesis awal PRD vs audit baseline pra-rilis vs 14 tiket simulasi dummy), dan 4 risiko PRD Bagian 12 (`R-01` s.d. `R-04`).

---

## Daftar File yang Dibuat

1. **`roles/05-qa-documentation/01-test-plan-dan-test-cases.md`**
   - Strategi uji 4 lapis (Vitest unit/contract, API/integration, UI/E2E manual, aksesibilitas & visual).
   - Matriks lingkungan pengujian: viewport mobile `>= 360px` (tinggi target sentuh tombol `>= 40px`) hingga desktop `>= 1280px`, lintas 4 browser (Chrome, Safari, Edge, Firefox 2 rilis stabil terakhir), serta kepatuhan WCAG 2.2 AA (`>= 4.5:1`, fokus keyboard `#1D4ED8`, `prefers-reduced-motion`).
   - Matriks **25 Test Cases (`TC-01` s.d. `TC-25`)** berformat Given/When/Then mencakup seluruh `F1`–`F10`, keamanan privasi kontak WA/email pada `F7`, proteksi `Auth` halaman & API, validasi alasan `Perlu Revisi Brief`, validasi URL Google Drive `F6`, state `loading/empty/error`, dan ekspor `.xlsx`.

2. **`roles/05-qa-documentation/02-sop-publikasi-pr-dan-template-brief.md`**
   - SOP resmi 1-pintu (`SOP-PR-01/2026`): alur baku 5 langkah, tabel SLA (`H-5` Poster/Feed/Story, `H-7` Spanduk/Banner, `H-10` Paket Lengkap, respon triage maks. 12 jam kerja), aturan `Perlu Revisi Brief` dan 2 putaran revisi minor, serta kebijakan struktur folder & hak akses arsip Google Drive.
   - Blok **Template Brief Publikasi siap salin** yang terpetakan penuh ke seluruh field `CreateRequestInput`, `DIVISIONS`, dan `MEDIA_FORMATS`.

3. **`roles/05-qa-documentation/03-template-balasan-wa-dan-jadwal-backup.md`**
   - 3 variasi **Template Balasan Singkat WhatsApp** bagi staf PR (DM pribadi, grup lintas divisi, dan permintaan mendadak `< H-5`) untuk mengarahkan seluruh permintaan ke `ReqPR - WEB` (mitigasi Risiko `R-01`).
   - **SOP Jadwal Backup Mingguan** (Jumat 16.30 WIB: ekspor `.xlsx` 3 sheet, penamaan `ReqPR_Master_YYYY-MM-DD.xlsx`, snapshot JSON/Google Sheets Version History, uji pemulihan bulanan) serta **SOP Arsip Semesteran** untuk menjaga sheet aktif `< 1.000` baris dan merotasi kredensial PR (mitigasi Risiko `R-02` & `R-04`).

4. **`roles/05-qa-documentation/04-outline-slide-presentasi-dan-lampiran.md`**
   - **Outline Presentasi 10 Slide** siap pindah ke PowerPoint/Google Slides (Sampul -> Masalah As-Is -> Riset & Disiplin Baseline -> Solusi To-Be -> Alur 5 Langkah & SLA -> Demo Portal Publik -> Demo Dashboard PR -> KPI `F10` & Mutu QA -> Risiko `R-01`..`R-04` -> Roadmap Go-Live) lengkap dengan aset visual dan catatan pembicara.
   - **Daftar Lampiran Bagian 13 PRD (`L-01` s.d. `L-14`)** yang memetakan seluruh artefak lokal terverifikasi di `d:\BINUS\bncc\RND`.

5. **`web/tests/reqpr.test.ts`**
   - Automated test suite Vitest mencakup 7 blok pengujian:
     - Validasi `F2`/`F3` (`validateCreateRequest`: payload valid, opsional `assetDriveUrl`, field wajib kosong, copywriting `< 15` karakter, email tidak valid, URL aset non-HTTPS).
     - Privasi data `F7` (`sanitizePublicRequest`: verifikasi 0 properti `requesterContact` & `requesterEmail` pada tiket tunggal dan seluruh 14 tiket `seed.json`).
     - Validasi `F5` (`validateUpdateRequest`: tolak `Perlu Revisi Brief` tanpa catatan / `< 10` karakter, terima `>= 10` karakter).
     - Validasi `F6` (`isValidGoogleDriveUrl` & `validateUpdateRequest`: terima `drive.google.com`/`docs.google.com` HTTPS, tolak URL random/HTTP/kosong saat ubah ke `Selesai`).
     - Auth internal PR (`verifyPrCredentials`, `createSessionToken`, `verifySessionToken`: lulus kode akses & email/password dummy, tolak kredensial salah & token yang dimodifikasi pada signature maupun payload).
     - KPI bulanan `F10` (`computeMonthlyStats`: verifikasi median triage, `<= 12` jam, `%` link GDrive valid, on-time rate, breakdown `byDivision` & `byPic`, serta konsistensi 14 tiket `seed.json`).
     - Ekspor `.xlsx` (`buildMasterWorkbookBuffer`: buffer valid terbaca `XLSX.read` dengan 3 sheet `Responses_Master`, `Rekap_KPI_Bulanan`, `Email_Log`).
     - End-to-End Store Flow (`listRequests` -> `createRequest` -> `updateRequest` ke `Diterima (ACC)` & `Selesai` -> `listNotifications`) lengkap dengan backup & restore otomatis file runtime `web/data/reqpr-master.json` dan `web/data/email-outbox.json` di `beforeAll`/`afterAll`.

6. **`sessions/session-07-qa-documentation/SESSION_SUMMARY.md`**
   - Dokumen ringkasan sesi ini.

---

## Catatan untuk Fase Integrasi Koordinator

- Seluruh 6 berkas berada tepat di dalam batas kepemilikan Sesi 07 (`roles/05-qa-documentation/`, `sessions/session-07-qa-documentation/`, dan `web/tests/`).
- Sesuai arahan sesi, `npm test` belum dijalankan di sini dan siap dieksekusi oleh koordinator pada tahap integrasi (`cd web; npm run typecheck; npm test`).
