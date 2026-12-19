# Definition of Ready (DoR) dan Definition of Done (DoD) — Fitur F1–F10

- **Proyek:** ReqPR - WEB (Cluster 1: PR: Request Publikasi yang Tercecer)
- **Role & PIC:** Project Leader (Albertus Kevin Tandiono)
- **Penerima Wajib:** System Analyst, UI/UX, Developer, dan QA & Documentation

Dokumen ini menetapkan gerbang kualitas minimum sebelum tiket mulai dikerjakan (DoR) dan sebelum fitur dinyatakan selesai atau layak rilis (DoD). Fitur yang tidak memenuhi salah satu gerbang wajib (terutama privasi `F7`, WCAG 2.2 AA, atau verifikasi `360px` & `1280px`) dikembalikan ke status pengerjaan.

---

## 1. Definition of Ready (DoR) Global

Sebuah tiket fitur (`Auth` atau `F1`–`F10`) baru boleh masuk pengerjaan pengembangan apabila memenuhi seluruh kriteria berikut:

- [ ] **Kontrak Data Terkunci:** Field input/output, tipe TypeScript (`web/src/types/reqpr.ts`, `web/src/types/ui.ts`), dan enum status (`web/src/lib/constants.ts`) sudah disepakati dan tidak menyisakan ambiguitas.
- [ ] **Aturan Bisnis & Validasi Jelas:** System Analyst telah merinci aturan validasi field wajib, format URL, matriks transisi status, dan penanganan error (kode HTTP dan pesan kesalahan).
- [ ] **Desain UI & State Lengkap:** Tim UI/UX telah menyerahkan tata letak desktop (`1280px`) dan mobile (`360px`) beserta spesifikasi 4 state dasar (default, loading/skeleton, empty, error).
- [ ] **Acceptance Criteria Deterministik:** Kriteria penerimaan tertulis dalam format `Given / When / Then` yang mencakup skenario normal dan minimal dua skenario gagal/batas (*edge case*).
- [ ] **Dependensi Terpetakan & Tidak Terblokir:** Endpoint upstream, skema penyimpanan `F3`, atau variabel `.env` yang dibutuhkan sudah tersedia atau memiliki stub yang disepakati.
- [ ] **Estimasi & PIC Tunggal Jelas:** Estimasi usaha <= 2 hari kerja per slice dan terdapat satu PIC utama yang bertanggung jawab hingga selesai.

---

## 2. Definition of Done (DoD) Global

Sebuah fitur hanya dapat ditandai **Done** setelah lulus kelima gerbang verifikasi berikut:

### A. Gerbang Kualitas Kode & Pengujian Otomatis
- [ ] `npm run typecheck` (`tsc --noEmit`) selesai tanpa 1 pun error TypeScript.
- [ ] `npm run build` (Next.js production build) berhasil tanpa error kompilasi atau warning fatal yang mematahkan rute.
- [ ] `npm run test` (`vitest run`) lulus 100%, mencakup unit/integration test untuk logic inti yang disentuh (generator tiket, transisi status, sanitasi PII, autentikasi, kalkulasi KPI).
- [ ] Tidak ada rahasia/kredensial production yang di-hardcode di kode sumber atau ter-commit ke repositori.

### B. Gerbang Keamanan Data & Privasi (Mandatory Blocker)
- [ ] **Kebijakan Nol Kebocoran PII pada `F7`:** Endpoint publik (`GET /api/public/requests`) dan halaman `/status` hanya mengekspos properti `PublicDesignRequest`. Field `requesterContact` (nomor WhatsApp) dan `requesterEmail` wajib dihapus di sisi server sebelum serialisasi JSON dan diverifikasi tidak muncul di DOM, HTML SSR, maupun respons Network DevTools.
- [ ] **Proteksi Autentikasi Internal PR:** Seluruh halaman `/pr/*` (selain `/pr/login`) dan API internal (`GET /api/requests`, `PATCH /api/requests/[ticketId]`, `GET /api/export`, `GET /api/notifications`, `GET /api/stats`) memverifikasi cookie sesi HMAC-SHA256 (`HttpOnly`, `SameSite=Lax`). Permintaan tanpa sesi valid wajib ditolak dengan HTTP `401 Unauthorized` atau diarahkan ke `/pr/login`.
- [ ] **Validasi Input & URL Aman:** Server memvalidasi seluruh payload `POST`/`PATCH`, menolak status di luar 5 enum baku, dan memastikan `assetDriveUrl` serta `gdriveResultUrl` hanya menerima URL `https://` yang aman (khusus `gdriveResultUrl` memverifikasi domain Google Drive / Google Docs yang valid dan menolak skema `javascript:` atau `data:`).

### C. Gerbang Aksesibilitas WCAG 2.2 AA
- [ ] **Kontras Warna >= 4.5:1:** Seluruh teks isi, label form, pesan error, tautan, dan 5 status badge (`STATUS_META` di `constants.ts`) memenuhi rasio kontras minimal `4.5:1` terhadap latar belakang (`#F8F7F4` / `#FFFFFF`); elemen UI non-teks dan border input memenuhi minimal `3:1`.
- [ ] **Navigasi Keyboard Penuh:** Seluruh alur pengguna (isi form, filter antrean, buka detail tiket, ubah status, login/logout) dapat dijalankan tanpa mouse menggunakan `Tab`, `Shift+Tab`, `Enter`, `Space`, dan `Escape`, dengan indikator `focus-visible` (`2px solid #1D4ED8`) selalu terlihat.
- [ ] **Semantik & Screen Reader:** Setiap input memiliki `<label htmlFor>` eksplisit; pesan validasi/error memakai `role="alert"` atau `aria-describedby`; struktur heading berurutan (`h1` tunggal per halaman); tombol ikon memiliki `aria-label`.
- [ ] **Preferensi Gerak & Keterbacaan Angka:** Transisi menghormati `prefers-reduced-motion`; angka KPI, tanggal, dan `ticketId` memakai `tabular-nums`.

### D. Gerbang Verifikasi Lintas Perangkat (`360px` & `1280px`)
- [ ] **Viewport Mobile (`360px x 800px`):** Tidak terjadi horizontal scroll liar pada body halaman; form `F2` dan pencarian `F7` nyaman diisi dengan satu tangan; tabel antrean beralih ke tampilan kartu atau kontainer scroll horizontal yang diberi petunjuk jelas; target klik tombol/link memadai (>= `44px` tinggi atau padding sentuh aman).
- [ ] **Viewport Desktop (`1280px x 800px`):** Hierarki visual, lebar kontainer, tata letak tabel Dashboard PR (`F4`), drawer/panel detail triage (`F5`), dan grid kartu KPI (`F10`) sejajar rapi tanpa teks terpotong atau elemen saling menumpuk.

### E. Gerbang State UI & Sign-Off QA
- [ ] State `Skeleton` (loading), `EmptyState` (hasil filter/antrean kosong), `ErrorState` (gagal memuat dengan tombol retry), dan umpan balik konfirmasi aksi tersedia serta telah diuji.
- [ ] Seluruh test case fitur pada dokumen QA berstatus **Pass** tanpa defect berseveritas Critical atau High yang masih terbuka.

---

## 3. Checklist DoR & DoD Spesifik per Fitur (`Auth` & `F1`–`F10`)

| Fitur | Syarat DoR Spesifik | Kriteria DoD Fungsional & Keamanan | Verifikator QA |
| :--- | :--- | :--- | :--- |
| **`Auth` (Login PR)** | Kontrak cookie HMAC & 2 metode login dari `.env` final (`01`). | Login via Kode Akses (`PR-CLUSTER1-2026`) dan email/password (`pr@reqpr.local`) berhasil set cookie `HttpOnly`; kredensial salah menampilkan error jelas tanpa membocorkan nilai benar; logout menghapus cookie; rute `/pr/*` terlindungi. | Marissa & Daniel |
| **`F1` (Beranda & SLA)** | Konten `SLA_RULES` dan wireframe `360px`/`1280px` final. | Menampilkan panduan lead time (`H-5`, `H-7`, `H-10`) dan target respon 12 jam kerja; CTA menuju `/request` dan `/status` berfungsi; kontras WCAG AA & tata letak mobile `360px` bebas overflow. | Marissa |
| **`F2` (Form Request)** | Daftar field `CreateRequestInput`, enum `DIVISIONS` & `MEDIA_FORMATS`, serta validasi URL Drive final. | Submit brief valid menghasilkan tiket `REQ-YYYYMM-NNN` berstatus `Menunggu ACC` dan menampilkan kartu konfirmasi tiket; field kosong/email invalid/tanggal tidak valid memicu pesan error spesifik per field; tombol `NEXT_PUBLIC_GFORM_URL` tampil kondisional bila `.env` terisi. | Marissa & Daniel |
| **`F3` (Storage Master)** | Skema 20 kolom & kontrak repository adapter (`dummy` vs `google_sheets`) final. | Baca/tulis ke `web/data/reqpr-master.json` persisten antar-reload; inisialisasi otomatis dari `seed.json`; ID `REQ-YYYYMM-NNN` tidak duplikat meski urutan data berubah; struktur adapter terpisah siap menerima implementasi Google Sheets API. | Daniel |
| **`F4` (Dashboard PR)** | Wireframe tabel/kartu antrean & aturan `getDeadlineBadge` final. | Menampilkan seluruh tiket dari master beserta ringkasan jumlah 5 status; default sortir memprioritaskan tenggat terdekat pada tiket aktif; badge urgensi (`Lewat`, `Deadline Hari Ini`, `Mendesak`, `H-x`) tampil akurat; kontak pemohon (`requesterContact`, `requesterEmail`) tampil hanya di sesi PR terautentikasi. | Marissa |
| **`F5` (Triage & Status)** | Matriks transisi 5 status (`01`) & daftar `PR_DESIGNERS` final. | Hanya transisi valid yang diizinkan server; pindah ke `Perlu Revisi Brief` menolak simpan jika `prNotes` kosong; pindah ke `Diterima (ACC)` mengisi `acceptedAt` otomatis; perubahan `picDesigner` & `prNotes` tersimpan dan langsung terlihat di Dashboard PR maupun `F7`. | Daniel |
| **`F6` (Link Hasil Drive)** | Regex/aturan validasi URL Google Drive final. | Transisi ke `Selesai` ditolak server jika `gdriveResultUrl` kosong atau bukan tautan Drive valid; saat valid, `completedAt` terisi otomatis dan tautan langsung bisa dibuka di tab baru (`rel="noopener noreferrer"`) dari panel PR dan halaman `F7`. | Daniel |
| **`F7` (Cek Status Publik)** | Kontrak `PublicDesignRequest` & wireframe `/status` final. | Dapat diakses tanpa login; pencarian berdasarkan `ticketId`, judul, dan divisi akurat; menampilkan status, `prNotes` (alasan revisi brief), `picDesigner`, dan `gdriveResultUrl` (jika `Selesai`); **wajib lolos audit 0 kebocoran `requesterContact` & `requesterEmail` pada DOM, SSR HTML, dan JSON API**. | Marissa (Blocker Gate) |
| **`F8` (Filter & Ekspor `.xlsx`)** | Daftar filter gabungan & struktur sheet ekspor `.xlsx` final. | Kombinasi filter status + divisi + PIC + pencarian teks bekerja akurat beserta tombol reset filter dan `EmptyState` saat hasil 0; tombol ekspor menghasilkan berkas `.xlsx` valid yang dapat dibuka di Excel/Google Sheets dengan seluruh 20 kolom header utuh dan hanya dapat diunduh oleh sesi PR terautentikasi. | Daniel |
| **`F9` (Notifikasi Email)** | Template subjek/isi untuk trigger `Diterima (ACC)` & `Selesai` (`EmailNotificationLog`) final. | Setiap transisi ke `Diterima (ACC)` atau `Selesai` mencatat log notifikasi baru (`MAIL-YYYYMM-NNN`, mode `DUMMY_LOG`) yang memuat tautan Drive saat `Selesai`; daftar log tampil di panel PR terautentikasi; arsitektur siap diaktifkan ke `SMTP_READY`. | Marissa |
| **`F10` (Statistik Bulanan)** | Rumus seluruh metrik `MonthlyStatsResponse` disetujui SA (`SA-02`). | Nilai total tiket, distribusi 5 status, `webAdoptionRatePct`, `medianTriageHours`, `triageWithinTargetPct`, `completedWithValidGdrivePct`, `onTimeCompletionRatePct`, rekap `byDivision`, dan beban `byPic` cocok 100% terhadap perhitungan manual atas data `seed.json`; visualisasi terbaca jelas di `360px` dan `1280px`. | Marissa & Daniel |
