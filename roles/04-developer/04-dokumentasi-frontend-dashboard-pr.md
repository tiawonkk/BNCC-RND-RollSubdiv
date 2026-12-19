# Dokumentasi Frontend Side 2 — Dashboard Internal Tim PR (`ReqPR - WEB`)

- **Proyek:** ReqPR - WEB (Cluster 1 — PR: Request Publikasi yang Tercecer)
- **Role / Sesi:** Sesi 06 — Frontend Developer (Side 2: Dashboard Internal Tim PR)
- **Pengembang:** Lutfiatul Munawarah & Venedicta Pheeby S.
- **Ruang Lingkup Fitur PRD:** Gerbang Akses Internal Tim PR, `F4` (Dashboard Antrean Terpusat), `F5` (Triage & Catatan Revisi Brief), `F6` (Tautan Hasil Final Google Drive), `F8` (Filter Multi-Kriteria & Penugasan PIC Desainer), `F9` (Outbox Notifikasi Email Otomatis), `F10` (Statistik KPI Bulanan & Beban Kerja).

---

## 1. Aesthetic Direction & Token Spec (FigCraft Anti-Slop)

### Visual Thesis
Dashboard Tim PR dirancang sebagai **meja komando operasional berdensitas tinggi** bergaya editorial studio yang tenang, terstruktur, dan cepat dipindai dalam hitungan detik:
- **Hierarki Permukaan (Surface Elevation):** Menggunakan palet netral hangat tanpa `#000000` murni maupun gradien ungu/neon:
  - Canvas: `bg-canvas` (`#F8F7F4`)
  - Permukaan Utama (kartu, tabel, drawer, kartu login): `bg-surface-1` (`#FFFFFF`)
  - Permukaan Sekunder (header tabel, panel kontak internal, petunjuk kredensial demo, track bar): `bg-surface-2` (`#F1EFEA`)
  - Garis Pemisah Hairline: `border-line-subtle` (`#E4E1D9`) dan `border-line-strong` (`#C8C3B8`)
- **Tipografi & Keterbacaan Numerik:**
  - `Plus Jakarta Sans` (`font-sans`) dengan `tracking-[-0.02em]` pada judul halaman (`h1`) dan angka KPI utama.
  - `JetBrains Mono` (`font-mono`) untuk kode tiket (`REQ-YYYYMM-NNN`), ID log email (`MAIL-YYYYMM-NNN`), kode akses, email, dan tautan Google Drive.
  - Kelas `tabular-nums` diterapkan pada seluruh counter status, tanggal, badge urgensi deadline, riwayat timestamp, persentase KPI, durasi jam, rasio ketepatan deadline, dan label angka grafik batang.
- **Aksen Terkendali & Kontras WCAG 2.2 AA (`>= 4.5:1`):**
  - Aksen institusional tunggal `Cobalt` (`#1D4ED8` / hover `#1E40AF` / soft `#EFF6FF`) dipakai khusus untuk CTA primer, status filter aktif, dan tautan aksi.
  - Warna semantik dibatasi ketat pada 5 status baku (`STATUS_META`), badge urgensi deadline (`getDeadlineBadge`), dan status pemenuhan target KPI.
- **Skala Spasial & Radius Konsentris:**
  - Irama `4px`/`8px` konsisten (`p-4`/`p-5`/`p-6`, `gap-2`/`gap-3`/`gap-4`/`gap-6`).
  - Radius konsentris: wadah luar `rounded-xl` (`12px`), input/tombol dalam `rounded-lg` (`8px`), badge/pil `rounded-md` (`6px`).
  - Target sentuh `min-h-[40px]` hingga `min-h-[44px]` pada seluruh tombol, tab, input, dan kartu filter interaktif.

---

## 2. Arsitektur Halaman, Komponen & Kontrak Integrasi

### 2.1 Struktur File Milik Side 2

| Path | Jenis | Fungsi Utama |
| :--- | :--- | :--- |
| `web/src/app/pr/login/page.tsx` | Halaman Next.js (`"use client"`) | Gerbang Akses Internal Tim PR dengan 2 tab (Kode Akses Internal & Akun Email PR), kotak kredensial dummy (`DUMMY_PR_CREDENTIALS`), dan tombol `Isi Kredensial Demo`. |
| `web/src/app/pr/page.tsx` | Halaman Next.js (`"use client"`) | Dashboard Antrean PR Terpusat (`F4`, `F5`, `F6`, `F8`), session guard `/api/auth/me`, header sinkronisasi + ekspor `.xlsx`, banner konfirmasi update + notifikasi F9. |
| `web/src/app/pr/statistik/page.tsx` | Halaman Next.js (`"use client"`) | Halaman Statistik Bulanan PR (`F10`) dan Outbox Notifikasi Email Otomatis (`F9`) dengan session guard, refresh paralel, dan penanganan state lengkap. |
| `web/src/components/pr/StatusSummaryCards.tsx` | Komponen UI | 5 kartu ringkasan status interaktif (`Menunggu ACC`, `Perlu Revisi Brief`, `Diterima (ACC)`, `Diproses`, `Selesai`) yang berfungsi sebagai toggle filter cepat. |
| `web/src/components/pr/QueueFilterBar.tsx` | Komponen UI | Toolbar filter `F8`: pencarian kode/judul/pemohon, dropdown Divisi, dropdown Status, dropdown PIC Desainer (+ `Belum Ditugaskan`), filter tenggat (`Semua Tenggat`, `Mendesak <= 3 Hari`, `7 Hari Ke Depan`), dan tombol Reset Filter. |
| `web/src/components/pr/RequestQueueTable.tsx` | Komponen UI | Tabel antrean terpusat (`F4`) berurutan deadline terdekat (desktop tabel berdensitas tinggi + kartu responsif `< md`), state `loading` (`TableSkeleton`), `empty` (`EmptyState`), `error` (`ErrorState`). |
| `web/src/components/pr/RequestTriageDrawer.tsx` | Komponen UI | Slide-over drawer untuk `F5`, `F6`, `F8`: inspeksi brief utuh, kontak WA & Email internal PR, timeline timestamp, tombol cepat ubah status, penugasan PIC, validasi wajib catatan revisi & URL Google Drive + tombol `Isi Contoh Link GDrive`. |
| `web/src/components/pr/StatsKpiGrid.tsx` | Komponen UI | 4 kartu KPI utama (`F10` & PRD Bagian 5): Adopsi Portal Web (`>= 95%`), Median Submit→ACC (`<= 12 jam`), Validitas Link GDrive (`100%`), dan Ketepatan Deadline (`%` & rasio `X / Y`). |
| `web/src/components/pr/StatsBarCharts.tsx` | Komponen UI | Strip distribusi 5 status + 2 grafik batang murni Tailwind/CSS: Total Request per Divisi (selesai vs berjalan) dan Beban Kerja per PIC Desainer PR (aktif vs selesai). |
| `web/src/components/pr/EmailOutboxPanel.tsx` | Komponen UI | Panel Outbox Notifikasi Email Otomatis (`F9`) dengan filter pemicu (`Semua`, `Diterima (ACC)`, `Selesai`), tampilan tabel desktop & kartu mobile. |
| `web/src/components/pr/pr-helpers.ts` | Utilitas Modul | Validasi URL Google Drive (`isValidGoogleDriveUrl`), generator URL contoh demo (`buildDemoGdriveUrl`), pengurutan antrean PR (`sortPrQueue`), helper urgensi & WhatsApp. |
| `web/src/components/pr/index.ts` | Barrel Export | Ekspor terpusat seluruh komponen dan helper Side 2. |

### 2.2 Ketergantungan Kontrak Komponen Bersama (`@/components/shared`)

Seluruh komponen bersama diimpor secara ketat sesuai kontrak `web/src/types/ui.ts`:
- `Navbar` (`variant="portal"` pada `/pr/login`; `variant="pr"`, `prUserName`, `onLogout` pada `/pr` dan `/pr/statistik`)
- `Footer` (`props: {}`)
- `StatusBadge` (`status`, `size="sm"`)
- `TableSkeleton`, `CardSkeleton` (`rows`)
- `EmptyState` (`title`, `description`, `actionLabel`, `actionHref`, `onAction`)
- `ErrorState` (`title`, `message`, `onRetry`)

### 2.3 Integrasi Kontrak API Backend

| Endpoint | Dipakai Di | Perilaku & Penanganan Error |
| :--- | :--- | :--- |
| `GET /api/auth/me` | `/pr/login`, `/pr`, `/pr/statistik` | Memverifikasi sesi aktif; redirect ke `/pr/login` jika `authenticated: false` atau status `401`. Pada `/pr/login`, otomatis redirect ke `/pr` jika sudah login. |
| `POST /api/auth/login` | `/pr/login` | Mengirim `{ accessCode }` atau `{ email, password }`; menampilkan error inline saat `401` dan redirect ke `/pr` saat `200`. |
| `POST /api/auth/logout` | `/pr`, `/pr/statistik` | Menghapus sesi cookie dan mengarahkan ulang ke `/pr/login`. |
| `GET /api/requests?scope=pr` (+ `&refresh=1`) | `/pr` | Memuat seluruh tiket internal PR (termasuk `requesterContact` & `requesterEmail`), menampilkan `lastSyncedAt`, badge `dataMode`, dan status cache. |
| `PATCH /api/requests/[id]` | `RequestTriageDrawer` (`/pr`) | Mengirim `UpdateRequestInput`; menangani error validasi `400` (`error` & `errors` per-field); memperbarui daftar antrean secara sinkron dan menampilkan banner konfirmasi + detail `notificationTriggered` (`F9`). |
| `GET /api/export/xlsx` | `/pr`, `/pr/statistik` | Tautan unduh langsung file Master Excel (`.xlsx`) live dari backend. |
| `GET /api/stats` | `/pr/statistik` | Memuat `MonthlyStatsResponse` untuk 4 kartu KPI, distribusi 5 status, grafik divisi, dan beban kerja PIC. |
| `GET /api/notifications` | `/pr/statistik` | Memuat daftar `EmailNotificationLog[]` untuk Panel Outbox F9. |

---

## 3. Aturan Validasi & Keamanan Sisi Klien

1. **Perlindungan Privasi Data Internal:** Kontak WhatsApp dan email pemohon hanya ditampilkan di dalam `RequestTriageDrawer` pada rute terautentikasi `/pr` (dengan label eksplisit *"Tersembunyi di Portal Publik"*).
2. **Validasi `F5` (`Perlu Revisi Brief`):** Saat status diubah ke `Perlu Revisi Brief`, textarea `prNotes` ditandai wajib dan diblokir sebelum submit apabila panjang teks bersih `< 10` karakter (selaras dengan aturan `validateUpdateRequest` di backend).
3. **Validasi `F6` (`Selesai` & Link Google Drive):** Saat status diubah ke `Selesai`, `gdriveResultUrl` wajib diisi dan wajib memenuhi pola URL HTTPS pada domain `drive.google.com` atau `docs.google.com` dengan path spesifik (serta menolak format URL non-Google Drive bila terisi pada status apa pun). Error validasi dari server (`400 { error, errors }`) turut dipetakan langsung ke input terkait.
4. **Prioritas Pengurutan Antrean (`F4`):** Fungsi `sortPrQueue` menempatkan tiket aktif (belum `Selesai`) di bagian atas secara kronologis dari `deadlineAt` terdekat (tiket lewat tenggat berada di urutan teratas), sementara tiket `Selesai` ditempatkan di bagian bawah.

---

## 4. Anti-Slop Craft Audit

- [x] **Zero Banned Clichés:** Tidak ada gradien ungu/indigo/cyan, tidak ada neon glow, tidak ada floating blobs, tidak ada emoji bullet headers, dan tidak ada angka KPI fiktif/hardcoded.
- [x] **Optical Alignment & Concentric Radii:** Kontainer luar `rounded-xl`, kontrol dalam `rounded-lg`, badge `rounded-md`; ikon `lucide-react` sejajar vertikal terhadap label teks.
- [x] **Tabular Numerals:** `tabular-nums` aktif pada seluruh angka ringkasan status, tanggal, countdown urgensi, timestamp audit, KPI bulanan, persentase, dan grafik batang.
- [x] **Aksesibilitas WCAG 2.2 AA & Keyboard:** Kontras teks dan status `>= 4.5:1`, `focus-visible` ring aktif, semantik `role="tablist"`/`role="tab"`/`role="dialog"`/`aria-modal`/`aria-pressed`/`aria-live`, tombol `Escape` menutup drawer, dan target sentuh `min-h-[40px]` pada seluruh kontrol interaktif.
- [x] **Cakupan State Lengkap:** Seluruh halaman dan panel menyediakan state `loading` (skeleton anti-CLS), `empty` (panduan jelas + aksi pemulihan), `error` (inline recovery + tombol coba lagi), dan `overflow` (`line-clamp-2`, `truncate`, `break-words`, `overflow-x-auto`, serta tampilan kartu responsif mobile).
