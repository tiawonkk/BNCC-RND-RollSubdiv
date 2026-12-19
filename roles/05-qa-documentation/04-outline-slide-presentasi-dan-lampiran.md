# Outline Slide Presentasi (10 Slide) & Daftar Lampiran Bagian 13 PRD

- **Proyek:** ReqPR - WEB (Cluster 1: PR: Request Publikasi yang Tercecer)
- **Penyusun:** Tim QA & Documentation (Marissa Davina Cahyono & Daniel Christofer)
- **Target Durasi Presentasi:** 10–12 menit (termasuk demo langsung 3–4 menit) + sesi tanya jawab
- **Status Bukti:** Seluruh angka simulasi dari `web/data/seed.json` ditandai eksplisit sebagai **data simulasi dummy** dan dipisahkan dari baseline empiris pra-rilis.

---

## Bagian A: Outline Slide Presentasi (Siap Pindah ke PowerPoint / Google Slides)

### Slide 1: Sampul & Tim Pengembang
- **Judul Slide:** `ReqPR - WEB`: Portal Satu Pintu Permintaan Desain & Antrean Terpusat Divisi PR
- **Subjudul:** Cluster 1 (PR: Request Publikasi yang Tercecer)
- **Isi Visual di Slide:**
  - Tagline operasional: Satu kanal pengajuan tanpa login, satu master data ber-ID tiket, satu pantauan antrean transparan.
  - Susunan tim 9 anggota (5 peran): Project Leader (Albertus Kevin Tandiono), System Analyst (Christian Immanuel Valerio, Dewi Salsabila Ramadhani), UI/UX (I Putu Agus Nanda Pratama, Rifqi Setya Perdana), Developer (Venedicta Pheeby S., Lutfiatul Munawarah), QA & Documentation (Marissa Davina Cahyono, Daniel Christofer).
- **Aset Visual:** Tangkapan layar beranda `ReqPR - WEB` (kanvas `#F8F7F4`, aksen kobalt `#1D4ED8`).
- **Catatan Pembicara:** Perkenalkan konteks Cluster 1 dan tujuan utama presentasi: menunjukkan bagaimana tim memecahkan masalah permintaan desain yang tercecer tanpa menambah beban akun baru bagi pemohon.

---

### Slide 2: Masalah Saat Ini (Kondisi As-Is)
- **Judul Slide:** Permintaan Publikasi Tercecer di Chat Menghambat Produksi PR
- **Isi Visual di Slide (4 Titik Friksi Utama):**
  1. **Kanal Terpecah:** Permintaan datang lewat DM WhatsApp ke desainer tertentu, grup lintas divisi, hingga pesan lisan sehingga mudah tertimbun.
  2. **Brief Tidak Seragam:** Copywriting belum final, dimensi tidak ditulis, atau folder aset Google Drive masih terkunci (*Request Access*), memicu chat bolak-balik.
  3. **Antrean Tidak Terlihat:** Pemohon tidak mengetahui posisi antrean maupun PIC desainer, sehingga terus menanyakan status secara manual.
  4. **Arsip Akhir Tercecer:** File hasil desain sering terkirim sebagai gambar terkompresi di chat alih-alih tersimpan pada folder Google Drive resmi.
- **Aset Visual:** Diagram alur As-Is singkat (Chat DM/Grup -> Tumpukan Chat -> Revisi Berulang -> Arsip Hilang).
- **Catatan Pembicara:** Jelaskan bahwa akar masalah bukan kurangnya kemampuan desainer, melainkan ketiadaan satu pintu masuk yang memvalidasi kelengkapan brief sebelum produksi dimulai.

---

### Slide 3: Riset Awal & Disiplin Validasi Baseline
- **Judul Slide:** Memisahkan Asumsi Awal PRD dari Pengukuran Baseline Empiris
- **Isi Visual di Slide:**
  - **Sumber Masalah yang Diidentifikasi:** Audit pola kerja PR menunjukkan perlunya standar SLA (`H-5`, `H-7`, `H-10`), format brief baku, dan pemisahan privasi kontak.
  - **Protokol Baseline Pra-Rilis (`03-checklist-validasi-baseline-kpi.md`):** Sebelum *go-live* penuh, tim mengaudit riwayat chat/arsip 30–60 hari terakhir ($N \ge 30$ request unik) untuk mengukur baseline aktual: % request informal, median jam triage, % brief langsung lengkap, dan % arsip Drive.
  - **Kejelasan Data Demo:** Seluruh 14 tiket pada demo hari ini (`web/data/seed.json`) adalah **data simulasi dummy** untuk verifikasi sistem dan rumus KPI, bukan klaim kinerja aktual lapangan.
- **Aset Visual:** Tabel perbandingan 3 lapis bukti (Hipotesis Awal PRD vs Audit Empiris Pra-Rilis vs Data Simulasi Dummy).
- **Catatan Pembicara:** Tegaskan kejujuran data: tim sengaja tidak mengarang angka sebelum-sesudah, melainkan menyiapkan protokol audit pra-rilis dan mekanisme pencatatan *shadow requests* agar evaluasi pasca-rilis objektif.

---

### Slide 4: Solusi To-Be & Keputusan Arsitektur Inti
- **Judul Slide:** Arsitektur `ReqPR - WEB`: Ringkas untuk Pemohon, Terkendali untuk Tim PR
- **Isi Visual di Slide (5 Keputusan Terkunci):**
  1. **Portal 1-Pintu Tanpa Login (`F1`, `F2`, `F7`):** Pemohon langsung mengajukan brief dan mengecek antrean; akun pemohon (`F11`) dan upload biner/editor desain (`F12`) sengaja ditetapkan *Out-of-Scope*.
  2. **ID Tiket Stabil (`REQ-YYYYMM-NNN`):** Counter sekuensial per bulan, tetap utuh meski baris antrean disortir atau difilter.
  3. **5 Status Baku Tervalidasi:** `Menunggu ACC` -> `Perlu Revisi Brief` / `Diterima (ACC)` -> `Diproses` -> `Selesai`.
  4. **Storage Adapter Siap Migrasi (`F3`):** Mode `dummy` lokal (`reqpr-master.json`) berbagi kontrak 20 kolom yang identik dengan Google Sheets (`Responses_Master`) + ekspor `.xlsx`.
  5. **Privasi & Auth Terpisah:** Publik menerima `PublicDesignRequest` (0 nomor WA & email); internal PR memakai cookie bertanda tangan HMAC-SHA256.
- **Aset Visual:** Diagram arsitektur 3 lapis (Portal Publik & Dashboard PR -> Next.js API + Validator + Auth -> Adapter JSON/Google Sheets & Ekspor XLSX).
- **Catatan Pembicara:** Jelaskan mengapa tim menolak login pemohon dan upload file biner: keduanya menambah gesekan yang justru membuat divisi lain kembali ke chat WhatsApp.

---

### Slide 5: Alur Operasional 5 Langkah & Aturan SLA
- **Judul Slide:** Standar Proses 5 Langkah, SLA `H-5/H-7/H-10`, dan Arsip Google Drive
- **Isi Visual di Slide:**
  - **Alur 5 Langkah (`SOP-PR-01/2026`):** (1) Siapkan brief & aset Drive *Viewer* -> (2) Submit `/request` -> (3) Triage PR maks. 12 jam kerja -> (4) Produksi oleh PIC (`Diproses`) -> (5) Unggah arsip & set status `Selesai` + link Google Drive.
  - **Tabel SLA:**
    - Poster / Feed / Story / Pengumuman: **min. H-5 hari kerja**
    - Spanduk / Banner cetak: **min. H-7 hari kerja**
    - Paket Publikasi Lengkap: **min. H-10 hari kerja**
    - Target respon ACC untuk seluruh kategori: **maks. 12 jam kerja**
  - **Pagar Mutu Otomatis:** Status `Perlu Revisi Brief` wajib alasan >= 10 karakter (hitung SLA *pause*); status `Selesai` wajib tautan `https://drive.google.com` atau `https://docs.google.com`.
- **Aset Visual:** Diagram horizontal 5 tahap dengan ikon warna 5 badge status WCAG AA.
- **Catatan Pembicara:** Tunjukkan bahwa SOP tidak hanya tertulis di dokumen, tetapi ditegakkan langsung oleh validasi server pada form dan dashboard PR.

---

### Slide 6: Demo Live Bagian 1 — Portal Publik Pemohon (`F1`, `F2`, `F7`)
- **Judul Slide:** Demo Portal Pemohon: Ajukan dalam < 3 Menit, Pantau Tanpa Login
- **Isi Visual di Slide (Skenario Demo 90 Detik):**
  1. Buka `/` (`F1`): tampilkan ringkasan SLA `H-5/H-7/H-10` dan navigasi bersih pada layar `1280px` & `360px`.
  2. Buka `/request` (`F2`): tunjukkan validasi error saat copywriting kurang dari 15 karakter atau URL non-HTTPS, lalu kirim brief valid hingga nomor tiket `REQ-YYYYMM-NNN` muncul.
  3. Buka `/status` (`F7`): cari tiket baru & tiket selesai `REQ-202612-001` (unduh link Google Drive).
  4. **Bukti Privasi Live:** Inspeksi Network/JSON respons `/api/requests` publik untuk membuktikan `requesterContact` dan `requesterEmail` tidak terkirim sama sekali.
- **Aset Visual:** 2 tangkapan layar cadangan (*fallback screenshots*) untuk `/request` (kartu konfirmasi tiket) dan `/status` (tampilan mobile `360px`).
- **Catatan Pembicara:** Tekankan dua hal saat demo: kemudahan pengisian tanpa login dan jaminan privasi nomor WA pemohon pada halaman antrean terbuka.

---

### Slide 7: Demo Live Bagian 2 — Dashboard Internal PR (`Auth`, `F4`–`F6`, `F8`, `F9`)
- **Judul Slide:** Demo Dashboard PR: Triage Cepat, Validasi Link Drive, dan Ekspor Master
- **Isi Visual di Slide (Skenario Demo 120 Detik):**
  1. Akses `/pr` tanpa login -> otomatis diarahkan ke `/pr/login`; masuk memakai Kode Akses `PR-CLUSTER1-2026`.
  2. Tampilkan tabel antrean (`F4`) dengan penanda urgensi deadline (`Lewat`, `Mendesak`, `H-5`) dan filter status/divisi (`F8`).
  3. Uji validasi `F5`: coba ubah tiket baru ke `Perlu Revisi Brief` tanpa catatan -> ditolak sistem; ubah ke `Diterima (ACC)` dengan PIC -> `acceptedAt` terisi & log notifikasi email `F9` otomatis bertambah.
  4. Uji validasi `F6`: coba ubah ke `Selesai` dengan URL `https://example.com` -> ditolak; isi tautan Google Drive valid -> status `Selesai`, `completedAt` tercatat, log email `F9` berisi link Drive.
  5. Klik ekspor `.xlsx` (`F8`): tunjukkan file unduhan dengan 3 sheet (`Responses_Master`, `Rekap_KPI_Bulanan`, `Email_Log`).
- **Aset Visual:** Tangkapan layar cadangan Dashboard `/pr` dan pratinjau 3 sheet Excel hasil ekspor.
- **Catatan Pembicara:** Tunjukkan bahwa setiap aturan SOP yang dipaparkan di Slide 5 benar-benar dikunci oleh backend, sehingga data master tidak pernah kotor oleh status selesai tanpa link arsip.

---

### Slide 8: Metrik KPI Bulanan (`F10`) & Bukti Verifikasi QA
- **Judul Slide:** Pengukuran Kinerja Berkelanjutan & Hasil Uji Mutu
- **Isi Visual di Slide:**
  - **KPI Bulanan (`F10` — Target Produksi vs Verifikasi Simulasi 14 Tiket `seed.json`):**
    - Adopsi kanal terstruktur (`ReqPR - WEB` / `GForm Terintegrasi`): target produksi `>= 95%` (rekap internal `computeMonthlyStats` + audit bulanan *shadow requests*).
    - Median waktu triage (`submittedAt -> acceptedAt`): target `<= 12 jam kerja` (simulasi `seed.json`: `3,83 jam`, 100% <= 12 jam).
    - Kepatuhan tautan Google Drive pada tiket `Selesai`: target `100%` (simulasi `seed.json`: `100%`, 4/4 tiket).
    - Ketepatan waktu penyelesaian (*on-time rate*): simulasi `seed.json`: `75%` (3/4 tiket tepat waktu, 1 terlambat H+1).
  - **Cakupan Verifikasi QA (`roles/05-qa-documentation/`):**
    - 25 Test Cases (`TC-01` s.d. `TC-25`) untuk `F1`–`F10`, privasi `F7`, auth, state `loading/empty/error`, dan `.xlsx`.
    - Automated test suite Vitest (`web/tests/reqpr.test.ts`) menguji validasi, sanitasi PII, auth HMAC, statistik KPI, ekspor `.xlsx`, dan alur E2E store.
    - Standar UI: WCAG 2.2 AA (`>= 4.5:1`), target sentuh mobile `>= 40px` di `360px`, desktop `>= 1280px`, lintas Chrome/Safari/Edge/Firefox.
- **Aset Visual:** Kartu metrik KPI dari `/pr` dan ringkasan tabel kelulusan pengujian.
- **Catatan Pembicara:** Jelaskan bahwa KPI membantu Koordinator PR memantau beban kerja per PIC desainer dan mendeteksi divisi dengan tingkat revisi brief tinggi secara objektif.

---

### Slide 9: Manajemen Risiko (Bagian 12 PRD) & Mitigasi Operasional
- **Judul Slide:** 4 Risiko Utama Pasca-Rilis dan Langkah Pencegahannya
- **Isi Visual di Slide (Tabel Ringkas 4 Risiko):**
  - **R-01 (Request tetap lewat chat WA):** Kebijakan *"No Ticket, No Design"* + 3 template balasan singkat WA untuk DM pribadi, grup lintas divisi, dan request mendadak < H-5.
  - **R-02 (Kerusakan struktur kolom Master):** Kunci header via Google Sheets *Protected Ranges*, pemetaan berdasar nama header, dan SOP backup mingguan `.xlsx` tiap Jumat 16.30 WIB.
  - **R-03 (Brief kurang / Drive terkunci):** Validasi wajib form `F2`, checklist pra-submit, pengingat izin *Anyone with the link*, dan kewajiban alasan `prNotes` >= 10 karakter saat revisi.
  - **R-04 (Kuota API Google Sheets & latensi):** Cache baca TTL pendek + invalidasi otomatis saat tulis, mode fallback `dummy`, serta SOP arsip semesteran menjaga tab aktif < 1.000 baris.
- **Aset Visual:** Matriks 4 kartu risiko berwarna netral dengan penanda PIC masing-masing.
- **Catatan Pembicara:** Soroti bahwa adopsi manusia (`R-01`) biasanya lebih sulit daripada masalah teknis; oleh karena itu tim menyiapkan template balasan WA praktis dan SOP backup mingguan sebagai bagian dari paket rilis.

---

### Slide 10: Rencana Go-Live & Penutup
- **Judul Slide:** Roadmap Transisi ke Produksi & Ajakan Penerapan
- **Isi Visual di Slide:**
  - **Langkah Transisi Go-Live (4 Tahap):**
    1. Lakukan audit baseline pra-rilis 30–60 hari ($N \ge 30$) dan sosialisasi SOP + Template Brief ke seluruh koordinator divisi.
    2. Rotasi kredensial `.env` produksi (`REQPR_PR_ACCESS_CODE`, `REQPR_PR_PASSWORD`, `REQPR_SESSION_SECRET`) dan aktifkan `REQPR_DATA_MODE=google_sheets` bila spreadsheet produksi siap.
    3. Jalankan kebijakan 1-pintu dengan dukungan 3 template balasan WA dan rutinitas backup mingguan Jumat.
    4. Evaluasi laporan KPI bulan pertama (`F10`) bersama Koordinator PR untuk menilai kebutuhan fitur v1.1 (misalnya aktivasi SMTP email otomatis).
  - **Penutup:** Ringkasan 1 kalimat manfaat proyek & ruang tanya jawab (Q&A).
- **Aset Visual:** Linimasa horizontal 4 minggu menuju operasional penuh + QR/tautan repositori dokumentasi.
- **Catatan Pembicara:** Tutup presentasi dengan merangkum kesiapan teknis (kode + automated test) maupun kesiapan operasional (SOP + template WA + jadwal backup), lalu buka sesi pertanyaan.

---

## Bagian B: Daftar Lampiran Bagian 13 PRD (Pemetaan Artefak Lokal `d:\BINUS\bncc\RND`)

Tabel berikut memetakan seluruh artefak lokal yang sudah dihasilkan di repositori `d:\BINUS\bncc\RND` ke struktur Lampiran Bagian 13 PRD. Status diverifikasi langsung terhadap isi direktori kerja pada 19 Desember 2026.

| Kode | Judul Lampiran (Bagian 13 PRD) | Peran / PIC | Lokasi File Lokal (`d:\BINUS\bncc\RND\...`) | Status di Disk |
| :--- | :--- | :--- | :--- | :--- |
| **L-01** | Kontrak Fondasi, Tipe Data & Data Simulasi Dummy | Koordinator Fondasi (Sesi 00) | `web/src/types/reqpr.ts`, `web/src/types/ui.ts`, `web/src/lib/constants.ts`, `web/src/lib/format.ts`, `web/data/seed.json`, `web/.env.example`, `sessions/session-00-foundation/SESSION_SUMMARY.md` | Tersedia |
| **L-02** | Penguncian 5 Keputusan Ambiguitas PRD | Project Leader (Albertus Kevin Tandiono) | `roles/01-project-leader/01-keputusan-5-ambiguitas-prd.md` | Tersedia |
| **L-03** | Sprint Plan, Backlog Prioritas & Pembagian 9 Anggota | Project Leader (Albertus Kevin Tandiono) | `roles/01-project-leader/02-sprint-plan-dan-pembagian-tugas.md` | Tersedia |
| **L-04** | Risk Register & Rencana Mitigasi (PRD Bagian 12) | Project Leader (Albertus Kevin Tandiono) | `roles/01-project-leader/03-risk-register-dan-mitigasi.md` | Tersedia |
| **L-05** | Definition of Ready (DoR) & Definition of Done (DoD) | Project Leader (Albertus Kevin Tandiono) | `roles/01-project-leader/04-definition-of-ready-and-done.md`, `sessions/session-01-project-leader/SESSION_SUMMARY.md` | Tersedia |
| **L-06** | Kontrak Skema `XLSX Master` (20 Kolom) & Google Sheets | System Analyst (Christian Immanuel Valerio & Dewi Salsabila Ramadhani) | `roles/02-system-analyst/01-kontrak-skema-xlsx-master.md` | Tersedia |
| **L-07** | Aturan SLA, Checklist Kelengkapan Brief & Validasi | System Analyst (Christian Immanuel Valerio & Dewi Salsabila Ramadhani) | `roles/02-system-analyst/02-aturan-sla-dan-checklist-brief.md` | Tersedia |
| **L-08** | Protokol Validasi Baseline & Rumus KPI Excel/Sheets | System Analyst (Christian Immanuel Valerio & Dewi Salsabila Ramadhani) | `roles/02-system-analyst/03-checklist-validasi-baseline-kpi.md` | Tersedia |
| **L-09** | Design System, Token Warna WCAG AA & Wireframe User Flow | UI/UX (I Putu Agus Nanda Pratama & Rifqi Setya Perdana) | `roles/03-ui-ux/01-design-system-dan-tokens.md`, `roles/03-ui-ux/02-wireframe-dan-user-flow.md`, `roles/03-ui-ux/03-state-matrix-dan-accessibility-audit.md`, `sessions/session-03-ui-ux/SESSION_SUMMARY.md` | Tersedia |
| **L-10** | Implementasi Backend, Auth HMAC, Store & Ekspor `.xlsx` | Developer Backend (Venedicta Pheeby S.) | `web/src/lib/validation.ts`, `web/src/lib/auth.ts`, `web/src/lib/store.ts`, `web/src/lib/sheets-adapter.ts`, `web/src/lib/xlsx-export.ts`, `web/src/app/api/requests/route.ts`, `web/src/app/api/requests/[id]/route.ts`, `web/src/app/api/auth/{login,logout,me}/route.ts`, `web/src/app/api/stats/route.ts`, `web/src/app/api/notifications/route.ts`, `web/src/app/api/export/xlsx/route.ts` | Tersedia |
| **L-11** | Implementasi Frontend Portal Publik & Dashboard PR | Developer Frontend (Lutfiatul Munawarah) | `web/src/app/layout.tsx`, `web/src/app/globals.css`, `web/src/app/page.tsx`, `web/src/app/pr/login/page.tsx`, `web/src/components/shared/*`, `web/src/components/portal/*`, `web/src/components/pr/*` (rute `/request`, `/status`, `/pr` dilengkapi sesi integrasi frontend) | Integrasi Paralel (Sesi 05 & 06) |
| **L-12** | Test Plan, Matriks 25 Test Cases & Automated Test Suite | QA & Documentation (Marissa Davina Cahyono & Daniel Christofer) | `roles/05-qa-documentation/01-test-plan-dan-test-cases.md`, `web/tests/reqpr.test.ts` | Tersedia (Sesi 07) |
| **L-13** | SOP Publikasi 1-Pintu, Template Brief, Template WA & SOP Backup | QA & Documentation (Marissa Davina Cahyono & Daniel Christofer) | `roles/05-qa-documentation/02-sop-publikasi-pr-dan-template-brief.md`, `roles/05-qa-documentation/03-template-balasan-wa-dan-jadwal-backup.md` | Tersedia (Sesi 07) |
| **L-14** | Outline Slide Presentasi, Daftar Lampiran & Ringkasan Sesi 07 | QA & Documentation (Marissa Davina Cahyono & Daniel Christofer) | `roles/05-qa-documentation/04-outline-slide-presentasi-dan-lampiran.md`, `sessions/session-07-qa-documentation/SESSION_SUMMARY.md` | Tersedia (Sesi 07) |

### Catatan Kelengkapan Sebelum Serah Terima Akhir
- Ringkasan sesi paralel yang masih berjalan saat dokumen ini disusun (`sessions/session-02-system-analyst/`, `sessions/session-04-dev-backend/`, `sessions/session-05-dev-frontend-portal/`, `sessions/session-06-dev-frontend-pr/`, serta dokumentasi teknis `roles/04-developer/`) akan melengkapi Lampiran `L-06` s.d. `L-11` pada tahap integrasi koordinator sebelum *go-live* dan presentasi demo.
