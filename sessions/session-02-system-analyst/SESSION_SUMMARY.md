# Session 02 — System Analyst Summary

- **Proyek:** ReqPR - WEB (Cluster 1 — PR: Request Publikasi yang Tercecer)
- **Role & PIC:** System Analyst (Christian Immanuel Valerio & Dewi Salsabila Ramadhani)
- **Status:** Selesai & Terverifikasi
- **Kontrak Acuan:** `web/src/types/reqpr.ts`, `web/src/lib/constants.ts`, `web/data/seed.json`

---

## 1. Daftar Deliverable yang Dihasilkan

| No | File | Ringkasan Isi |
| :---: | :--- | :--- |
| 1 | `roles/02-system-analyst/01-kontrak-skema-xlsx-master.md` | Pemetaan 1-ke-1 seluruh **20 kolom** `DesignRequest` (`A:T`) pada `Responses_Master`, penegakan privasi F7 (`requesterContact` & `requesterEmail` berstatus `Internal PR Only` / dilarang tampil di F7), enum baku, matriks transisi status, skema `Email_Log` (11 kolom `A:K`), spesifikasi `Ticket ID` (`REQ-YYYYMM-NNN`), dan kebijakan `Protected Ranges`. |
| 2 | `roles/02-system-analyst/02-aturan-sla-dan-checklist-brief.md` | Ketentuan SLA (`H-5`, `H-7`, `H-10` hari kerja; respon triage ACC maks. 12 jam kerja; jeda jam saat `Perlu Revisi Brief`), checklist wajib 7 poin untuk pemohon & triage PR, template cepat `PR Notes`, spesifikasi teknis 6 format media standar (`MEDIA_FORMATS`), serta 2 studi kasus lengkap (Brief Benar -> `Diterima (ACC)` vs Brief Bermasalah -> `Perlu Revisi Brief`). |
| 3 | `roles/02-system-analyst/03-checklist-validasi-baseline-kpi.md` | Protokol audit baseline historis pra-rilis (`[Asumsi awal]` PRD Bagian 5 dengan sampel minimal $N \ge 30$ dan mitigasi *shadow requests*), serta rumus Google Sheets & Microsoft Excel siap pakai untuk 3 KPI utama (Adopsi `ReqPR - WEB` `>= 95%`, Median Triage `<= 12 jam kerja` untuk `>= 90%` brief, dan Validitas Link GDrive `100%`) plus KPI pendukung *On-Time Completion*. |
| 4 | `roles/02-system-analyst/04-setup-google-workspace.gs` | Google Apps Script (V8, lulus pemeriksaan sintaks VM) berisi `setupReqPRWorkspace()`, `onFormSubmit(e)` (berpengunci `LockService`, auto `REQ-YYYYMM-NNN`), `onStatusChangeNotify(e)` (gate validasi `Link Hasil GDrive` sebelum `Selesai`, auto-timestamp ACC/Selesai, pengiriman email F9 idempoten via `MailApp`, dan logging ke `Email_Log`), serta fungsi utilitas `reinstallTriggers()` dan `checkMailQuota()`. |
| 5 | `roles/02-system-analyst/05-panduan-setup-google-workspace.md` | Panduan operasional 5 menit langkah demi langkah bagi tim PR untuk beralih dari mode `dummy` ke Google Workspace resmi, termasuk verifikasi trigger, uji end-to-end, aturan privasi berbagi (`Restricted` untuk Spreadsheet), daftar variabel `.env` untuk tim Developer, dan tabel troubleshooting. |
| 6 | `roles/02-system-analyst/generate_dummy_xlsx.mjs` | Script Node.js ESM yang membaca `web/data/seed.json` dan memuat `xlsx` (`^0.18.5`) dari `web/node_modules/xlsx` via `createRequire` untuk menghasilkan `ReqPR_Master_Dummy.xlsx` dengan format tanggal Excel serial (WIB / UTC+7), rumus KPI non-array lintas Excel/Sheets, cached values terverifikasi, lebar kolom rapi, dan autofilter. |
| 7 | `roles/02-system-analyst/ReqPR_Master_Dummy.xlsx` | File Excel nyata (31.526 bytes) dengan 3 sheet sinkron (`Responses_Master`, `Rekap_KPI_Bulanan`, `Email_Log`). |

---

## 2. Temuan Penting Sinkronisasi Kontrak Data

1. **Jumlah Field `DesignRequest` adalah 20 Kolom (`A:T`), Bukan 19:**
   Berdasarkan inspeksi langsung `web/src/types/reqpr.ts` (baris 16–37), `interface DesignRequest` memiliki tepat **20 atribut** (`submittedAt` + 10 field input `CreateRequestInput` + 9 kolom operasional PR/sistem). Seluruh 20 kolom dipetakan utuh pada `01-kontrak-skema-xlsx-master.md`, `04-setup-google-workspace.gs`, dan `ReqPR_Master_Dummy.xlsx` tanpa membuang satu pun field kontrak.
2. **Pemisahan Privasi F7 di Tingkat Drive & API:**
   Dalam `04-setup-google-workspace.gs`, file `ReqPR_Master` sengaja tidak diletakkan di dalam folder `ReqPR - Arsip Hasil Desain` agar folder arsip dapat dibagikan ke pemohon sebagai *Viewer*, sementara spreadsheet yang memuat `requesterContact` (Kolom `D`) dan `requesterEmail` (Kolom `E`) tetap berstatus **Restricted**.
3. **Kompatibilitas Rumus `MEDIAN` Lintas Excel & Google Sheets:**
   Rumus median waktu triage menggunakan tabel helper non-array pada `Rekap_KPI_Bulanan` (`C44:E243`) sehingga bekerja konsisten di Google Sheets maupun seluruh versi Microsoft Excel tanpa memicu `#VALUE!` dari *legacy CSE array formulas*.

---

## 3. Hasil Verifikasi `ReqPR_Master_Dummy.xlsx`

Eksekusi `node "d:\BINUS\bncc\RND\roles\02-system-analyst\generate_dummy_xlsx.mjs"` dan pembacaan ulang dengan `xlsx` (`cellFormula: true, cellNF: true, cellStyles: true`) memverifikasi hasil berikut:

- **Status File:** Terbentuk dan non-empty di `d:\BINUS\bncc\RND\roles\02-system-analyst\ReqPR_Master_Dummy.xlsx`
- **Ukuran File:** `31.526 bytes`
- **Daftar Sheet (3/3 tepat):** `["Responses_Master", "Rekap_KPI_Bulanan", "Email_Log"]`
- **Verifikasi Dimensi & Atribut Sheet:**
  - `Responses_Master`: rentang `A1:T15` (1 baris header + **14 baris data seed**, 20 kolom baku `A:T`, 20 lebar kolom, autofilter `A1:T15`, tanggal tersimpan sebagai Excel serial WIB dengan format `yyyy-mm-dd hh:mm:ss` / `yyyy-mm-dd`).
  - `Rekap_KPI_Bulanan`: rentang `A1:F57` (57 baris, 6 kolom, 6 lebar kolom, seluruh sel KPI memuat formula Excel/Sheets aktif + nilai cached akurat).
  - `Email_Log`: rentang `A1:K7` (1 baris header + **6 baris log email F9**, 11 kolom baku `A:K`, 11 lebar kolom, autofilter `A1:K7`).
- **Hasil Simulasi KPI Data Seed Dummy (Terverifikasi dari Formula & Cached Values):**
  - `KPI 1` (Adopsi `ReqPR - WEB` internal master): **85,71%** (`12` dari `14` tiket; `2` tiket via `GForm Terintegrasi`)
  - `KPI 2a` (Median Submit -> ACC, Jam Kerja 09.00–17.00 WIB): **3,50 jam** (basis `9` tiket ter-ACC)
  - `KPI 2b` (Proporsi ACC `<= 12` Jam Kerja): **100,00%** (`9` dari `9` tiket)
  - `KPI 2c` (Median Submit -> ACC, Jam Kalender): **3,83 jam**
  - `KPI 3` (Rasio `Selesai` dengan `Link Hasil GDrive` valid): **100,00%** (`4` dari `4` tiket `Selesai`)
  - `KPI +` (On-Time Completion Rate): **75,00%** (`3` dari `4` tiket `Selesai`)
- **Validasi Sintaks Apps Script (`04-setup-google-workspace.gs`):** Lulus uji parse V8 (`vm.Script`) tanpa error sintaks.

---

## 4. Catatan Handoff untuk Sesi Berikutnya

- **Sesi 04 (Developer Backend):** Saat membangun adapter Google Sheets (`REQPR_DATA_MODE=google_sheets`), gunakan persis urutan 20 kolom `A:T` pada tab `Responses_Master` dan 11 kolom `A:K` pada tab `Email_Log`. Pastikan endpoint publik F7 menyaring kolom `D` (`requesterContact`) dan `E` (`requesterEmail`) di server.
- **Sesi 05–06 (Developer Frontend Portal & PR):** Rujuk `02-aturan-sla-dan-checklist-brief.md` untuk copy teks bantuan SLA (`H-5`/`H-7`/`H-10`), checklist brief pada form `/request`, dan pesan validasi link Google Drive sebelum tombol `Selesai`.
- **Sesi 07 (QA & Documentation):** Gunakan `ReqPR_Master_Dummy.xlsx` dan matriks skenario pada `02-aturan-sla-dan-checklist-brief.md` serta `03-checklist-validasi-baseline-kpi.md` sebagai acuan test case fungsional, privasi F7, dan rekonsiliasi angka KPI.
