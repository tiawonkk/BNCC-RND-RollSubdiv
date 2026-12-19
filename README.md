# BNCC-RND-RollSubdiv — ReqPR - WEB (Cluster 1)

Implementasi lengkap seluruh deliverable dari PRD **ReqPR - WEB** (`PR: Request Publikasi yang Tercecer`) mencakup fitur **P0 `F1`–`F6` + Auth**, **P1 `F7`–`F8`**, **P2 `F9`–`F10`**, **Integrasi Email SMTP (`nodemailer`) + Fallback Outbox**, **Passwordless Self-Service CRUD via Magic Link Email (`/request/kelola`)**, **Form Split 2 Kolom + Live Brief Preview**, serta **List Jobdesk Anggota Tim PR**.

- **File Desain Figma Live (v3 Soft-Canvas + White Cards):** https://www.figma.com/design/M2oqDpqowMe7ALpE4GiAvv

Seluruh artefak disimpan di folder ini dan dipisahkan per **Role** (`roles/`) serta per **Sesi Bercabang** (`sessions/`), dengan aplikasi web utuh pada folder `web/`.

---

## Cara Menjalankan Aplikasi Web (Mode Dummy Lokal)

```powershell
cd web
npm install
npm run dev
```

Buka `http://localhost:3000`:
- **Portal Pemohon (Tanpa Login):**
  - `/` — **F1:** Halaman Awal Portal Pemohon (alur 1-pintu, SLA, CTA maks. 2 klik ke form)
  - `/panduan` — **F2:** Panduan Cara Bikin Request (checklist interaktif, rasio media, contoh brief benar vs salah)
  - `/request` — **F3:** Formulir Request Desain (mode simulasi `GForm -> XLSX Master`, otomatis buat `Ticket ID`)
  - `/status` — **F7:** Cek Status Antrean Publik tanpa login (nomor WhatsApp & email pemohon otomatis disensor)
- **Dashboard Tim PR (Akses Internal):**
  - `/pr/login` — Gerbang Akses Internal Tim PR
  - `/pr` — **F4, F5, F6, F8:** Antrean terpusat terurut deadline, triage ACC/Revisi Brief (wajib alasan), input Link GDrive valid + Selesai, filter & penugasan PIC, unduh `.xlsx` live
  - `/pr/statistik` — **F9 & F10:** Statistik Bulanan PR, 3 KPI PRD Bagian 5, beban PIC, dan Outbox Log Notifikasi Email Otomatis

### Kredensial Dummy Tim PR
- **Kode Akses Internal:** `PR-CLUSTER1-2026`
- **Email & Password:** `pr@reqpr.local` / `PR-Cluster1-2026`

### Perintah Verifikasi
```powershell
cd web
npm run typecheck   # Verifikasi TypeScript
npm test            # Jalankan automated test suite Vitest
npm run build       # Production build Next.js
```

---

## Struktur Folder per Role (`roles/`)

| Folder | Role & Anggota (PRD Bagian 2) | Isi Deliverable |
| :--- | :--- | :--- |
| `roles/01-project-leader/` | **Project Leader** — Albertus Kevin Tandiono | Keputusan 5 ambiguitas PRD, Sprint Plan & pembagian 9 anggota, Risk Register 4 risiko, DoR & DoD (`F1`–`F10`) |
| `roles/02-system-analyst/` | **System Analyst** — Christian Immanuel Valerio, Dewi Salsabila Ramadhani | Kontrak 20 kolom `XLSX Master`, aturan SLA & checklist brief, validasi baseline KPI, Google Apps Script `04-setup-google-workspace.gs`, panduan migrasi 5 menit, generator & file nyata `ReqPR_Master_Dummy.xlsx` |
| `roles/03-ui-ux/` | **UI/UX** — I Putu Agus Nanda Pratama, Rifqi Setya Perdana | Design system putih minimalis (`#FFFFFF`) & contrast matrix WCAG 2.2 AA, wireframe desktop (`>= 1280px`) & mobile (`>= 360px`), matriks state (`loading/empty/error`), komponen shared `web/src/components/shared/`, dan **[File Figma Live](https://www.figma.com/design/M2oqDpqowMe7ALpE4GiAvv)** |
| `roles/04-developer/` | **Developer** — Venedicta Pheeby S., Lutfiatul Munawarah | Arsitektur & kontrak API, panduan migrasi dummy ke Google Sheets API, dokumentasi frontend Portal Pemohon & Dashboard PR, kode web utuh di `web/` |
| `roles/05-qa-documentation/` | **QA & Documentation** — Marissa Davina Cahyono, Daniel Christofer | Test Plan & 25 Test Cases (`TC-01`–`TC-25`), SOP Publikasi PR & template brief, template balasan WA 1-pintu & jadwal backup/arsip, outline slide 10 slide & daftar Lampiran Bagian 13, automated test `web/tests/reqpr.test.ts` |

---

## Peta Sesi Bercabang (`sessions/`)

| Sesi | Ringkasan | File Laporan Sesi |
| :--- | :--- | :--- |
| **Session 00 — Foundation** | Init repo Git, scaffold Next.js, kontrak tipe, konstanta status WCAG AA, seed 14 tiket & 6 email log | `sessions/session-00-foundation/SESSION_SUMMARY.md` |
| **Session 01 — Project Leader** | Penguncian 5 ambiguitas, sprint backlog 9 anggota, risk register, DoR/DoD | `sessions/session-01-project-leader/SESSION_SUMMARY.md` |
| **Session 02 — System Analyst** | Skema 20 kolom XLSX, SLA, baseline KPI, Apps Script `.gs`, file nyata `ReqPR_Master_Dummy.xlsx` | `sessions/session-02-system-analyst/SESSION_SUMMARY.md` |
| **Session 03 — UI/UX Designer** | Design tokens, wireframe responsif, audit aksesibilitas, shared React UI kit | `sessions/session-03-ui-ux/SESSION_SUMMARY.md` |
| **Session 04 — Backend Developer** | Store dummy + cache TTL 10 dtk, Auth HMAC, validasi `F3/F5/F6`, sanitizer `F7`, trigger `F9`, stats `F10`, ekspor `.xlsx`, 8 API route | `sessions/session-04-dev-backend/SESSION_SUMMARY.md` |
| **Session 05 — Frontend Portal** | Halaman publik tanpa login `F1` (`/`), `F2` (`/panduan`), `F3` (`/request`), `F7` (`/status`) | `sessions/session-05-dev-frontend-portal/SESSION_SUMMARY.md` |
| **Session 06 — Frontend PR Dashboard** | Halaman internal PR `/pr/login`, `F4/F5/F6/F8` (`/pr`), dan `F9/F10` (`/pr/statistik`) | `sessions/session-06-dev-frontend-pr/SESSION_SUMMARY.md` |
| **Session 07 — QA & Documentation** | 25 Test Cases, SOP, template WA, jadwal backup, outline slide, dan suite Vitest | `sessions/session-07-qa-documentation/SESSION_SUMMARY.md` |

---

## Batasan Out-of-Scope yang Tetap Dijaga (PRD v1.0)
- **F11:** Tidak ada registrasi/login bagi divisi pemohon.
- **F12:** Tidak ada unggah file mentah desain ke server web sendiri ataupun editor desain bawaan.
- Tidak ada chat revisi di dalam web ataupun penjadwalan posting otomatis media sosial.
