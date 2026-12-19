# Session 01 — Project Leader (Albertus Kevin Tandiono)

- **Role:** Project Leader
- **PIC:** Albertus Kevin Tandiono
- **Status:** Selesai
- **Dasar Kontrak:** `web/src/types/reqpr.ts`, `web/src/lib/constants.ts`, `web/.env.example`, `sessions/session-00-foundation/SESSION_SUMMARY.md`

---

## Ringkasan Output Sesi 01

Sesi ini mengunci seluruh arah keputusan produk, prioritas eksekusi 2 sprint, pembagian kerja spesifik ke 9 anggota tim, kendali risiko operasional/teknis dari PRD Bagian 12, serta gerbang kualitas DoR/DoD untuk fitur `F1`–`F10` (beserta `Auth` internal PR).

### Daftar Dokumen yang Dihasilkan
1. `roles/01-project-leader/01-keputusan-5-ambiguitas-prd.md`
   Mengunci 5 keputusan PRD secara resmi: (1) storage aktif Google Sheets native + ekspor `.xlsx` dengan mode lokal `REQPR_DATA_MODE=dummy` di `web/data/reqpr-master.json` via repository adapter, (2) daftar baku 5 status beserta matriks transisi dan validasi server, (3) skema ID unik `REQ-YYYYMM-NNN` yang immutable terhadap pengurutan baris, (4) alur revisi setelah `Perlu Revisi Brief` melalui `F7` + folder Drive yang sama, dan (5) login internal PR berbasis signed HMAC-SHA256 HTTP-only cookie (`PR-CLUSTER1-2026` atau `pr@reqpr.local` dari `.env`).
2. `roles/01-project-leader/02-sprint-plan-dan-pembagian-tugas.md`
   Memetakan Sprint 1 (P0 MVP: `Auth`, `F1`–`F6`) dan Sprint 2 (P1: `F7`–`F8`, P2: `F9`–`F10`, QA penuh & Go-Live), mengunci daftar Out-of-Scope (`F11` login pemohon, `F12` upload file biner & editor desain), menyusun tabel backlog prioritas/estimasi/dependensi, serta membagi tanggung jawab spesifik ke 9 anggota tim.
3. `roles/01-project-leader/03-risk-register-dan-mitigasi.md`
   Menyusun matriks pelacakan 4 risiko PRD Bagian 12 (`R-01` resistensi adopsi chat WA, `R-02` kerusakan struktur kolom `XLSX Master`, `R-03` brief tidak lengkap/Drive terkunci, `R-04` batas kuota API & latensi) lengkap dengan kemungkinan, dampak, indikator deteksi dini, mitigasi konkret, PIC, rencana kontinjensi, dan jadwal review.
4. `roles/01-project-leader/04-definition-of-ready-and-done.md`
   Menetapkan checklist DoR dan DoD global serta matriks verifikasi per fitur (`Auth`, `F1`–`F10`), termasuk 3 gerbang wajib: 0 kebocoran nomor WA/email di `F7` (`PublicDesignRequest`), kepatuhan WCAG 2.2 AA, dan verifikasi lintas perangkat `360px` & `1280px`.
5. `sessions/session-01-project-leader/SESSION_SUMMARY.md`
   Ringkasan hasil sesi dan daftar serah terima ke sesi berikutnya.

---

## Snapshot Keputusan Inti untuk Referensi Cepat Tim

- **Storage:** `REQPR_DATA_MODE=dummy` -> `web/data/reqpr-master.json` (seed: `web/data/seed.json`); target produksi `google_sheets` (tab `Responses_Master`) + ekspor `.xlsx`.
- **5 Status Baku:** `Menunggu ACC`, `Perlu Revisi Brief`, `Diterima (ACC)`, `Diproses`, `Selesai`.
- **ID Tiket:** `REQ-YYYYMM-NNN` (counter atomik per bulan, bebas dependensi nomor baris).
- **Auth PR:** Signed HMAC cookie (`HttpOnly`, `SameSite=Lax`) dengan Kode Akses Internal (`REQPR_PR_ACCESS_CODE`) atau email/password (`REQPR_PR_EMAIL` + `REQPR_PR_PASSWORD`).
- **Out-of-Scope Terkunci:** `F11` (login pemohon) dan `F12` (upload berkas biner & editor desain di aplikasi).

---

## Status Kesiapan Serah Terima ke Role Berikutnya

- **Siap diserahkan ke Sesi 02 (System Analyst: Christian Immanuel Valerio, Dewi Salsabila Ramadhani):** Gunakan Keputusan 1–5 untuk merinci skema 20 kolom `Responses_Master`, spesifikasi endpoint API `F1`–`F10`, state transition diagram, alur `Perlu Revisi Brief`, dan definisi matematis seluruh KPI pada `MonthlyStatsResponse`.
- **Siap diserahkan ke Sesi 03 (UI/UX: I Putu Agus Nanda Pratama, Rifqi Setya Perdana):** Gunakan peta fitur `F1`–`F10` dan gerbang DoD (WCAG 2.2 AA, kontras >= 4.5:1, viewport `360px` & `1280px`, 4 state UI) sebagai acuan wireframe dan spesifikasi komponen.
- **Siap diserahkan ke Sesi 04–06 (Developer: Venedicta Pheeby S., Lutfiatul Munawarah):** Mulai eksekusi setelah kontrak SA dan spesifikasi UI/UX final sesuai jalur kritis Sprint 1 (`F3` & `AUTH` -> `F1`, `F2`, `F4`, `F5`, `F6`) lalu Sprint 2 (`F7`–`F10`).
- **Siap diserahkan ke Sesi 07 (QA & Documentation: Marissa Davina Cahyono, Daniel Christofer):** Gunakan matriks DoD per fitur dan Risk Register (`R-01` s.d. `R-04`) untuk membangun test case, audit privasi `F7`, pengujian edge case, dan SOP Go-Live.
