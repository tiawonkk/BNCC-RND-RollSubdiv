# Dokumentasi Frontend — Side 1 Portal Pemohon (ReqPR - WEB)

- **Role:** Frontend Developer — Side 1 Portal Pemohon
- **Penanggung Jawab:** Lutfiatul Munawarah
- **Cluster:** Cluster 1 — PR: Request Publikasi yang Tercecer
- **Stack:** Next.js 15 (App Router), React 19, TypeScript (`strict: true`), Tailwind CSS 3, `lucide-react`

---

## 1. Arah Visual & Token Desain (FigCraft Editorial Studio)

Antarmuka Side 1 Portal Pemohon dibangun mengikuti arah **Editorial Studio** yang tenang, lugas berbahasa Indonesia, dan bebas dari klise UI generik (*zero purple-indigo gradients, zero glowing blobs, zero emoji bullet headers*).

- **Hierarki Surface & Border:**
  - Kanvas utama: `bg-canvas` (`#F8F7F4` — warm parchment)
  - Kartu konten & formulir: `bg-surface-1` (`#FFFFFF`)
  - Panel sekunder / banner info / tabel header: `bg-surface-2` (`#F1EFEA`)
  - Garis pemisah halus: `border-line-subtle` (`#E4E1D9`) dan `border-line-strong` (`#C8C3B8`)
- **Aksen & Tipografi:**
  - Aksen tunggal terkendali: Cobalt institusional `bg-accent` (`#1D4ED8`) & `hover:bg-accent-hover` (`#1E40AF`) dengan surface lembut `bg-accent-soft` (`#EFF6FF`).
  - Tipografi utama `Plus Jakarta Sans` (`font-sans`, tracking `-0.02em` hingga `-0.025em` pada heading besar) dipadukan dengan `JetBrains Mono` (`font-mono`) dan `tabular-nums` pada Kode Tiket (`REQ-YYYYMM-NNN`), dimensi media, tanggal deadline, timestamp, dan rasio progres.
- **Keterjangkauan & Ergonomi:**
  - **ZERO Login** untuk seluruh alur pemohon (`/`, `/panduan`, `/request`, `/status`).
  - Jarak klik dari beranda (`/`) ke formulir pengajuan (`/request`): **1 klik** (memenuhi batas maksimal 2 klik pada PRD).
  - Target sentuh mobile (`min-h-[44px]`) pada seluruh tombol CTA, tautan aksi, input, dropdown, dan checkbox checklist.
  - Responsif rapi dari viewport `360px` (kartu bertumpuk tanpa *horizontal overflow*) hingga `1280px+` (layout grid & tabel terstruktur sejajar `max-w-7xl` dengan `Navbar` dan `Footer`).

---

## 2. Arsitektur Halaman & Komponen Side 1

### 2.1 Daftar File Kepemilikan

| Path File | Tipe | Fungsi Utama |
| :--- | :--- | :--- |
| `web/src/app/page.tsx` | Server Component | **F1 — Halaman Awal Portal Pemohon Tanpa Login** |
| `web/src/app/panduan/page.tsx` | Server Component | **F2 — Halaman Panduan Cara Bikin Request** |
| `web/src/app/request/page.tsx` | Server Component | **F3 — Halaman Formulir Request Desain** |
| `web/src/app/status/page.tsx` | Server Component | **F7 — Halaman Cek Status Antrean Publik** (`<Suspense>` boundary) |
| `web/src/components/portal/BriefChecklist.tsx` | Client Component | Checklist interaktif 5 syarat wajib brief dengan progres real-time |
| `web/src/components/portal/RequestForm.tsx` | Client Component | Formulir lengkap `CreateRequestInput`, validasi inline, submit API, dan layar konfirmasi tiket |
| `web/src/components/portal/PublicStatusTracker.tsx` | Client Component | Pencarian, filter divisi/status, privasi publik, tampilan responsif kartu/tabel, dan tautan hasil Drive |
| `web/src/components/portal/index.ts` | Barrel Export | Ekspor bersama komponen portal |

### 2.2 Ketergantungan Komponen Bersama (`@/components/shared`)

Seluruh halaman menggunakan komponen bersama sesuai kontrak terkunci pada `web/src/types/ui.ts`:

- `Navbar` (`variant="portal"`) dan `Footer` pada keempat halaman (`/`, `/panduan`, `/request`, `/status`).
- `StatusBadge` pada layar konfirmasi F3 (`size="md"`) dan daftar antrean F7 (`size="sm"`).
- `CardSkeleton` (`rows={4}`) sebagai fallback `<Suspense>` dan indikator `loading` awal di F7.
- `EmptyState` (dengan CTA ke `/request`) dan `ErrorState` (dengan handler `onRetry`) di F7.

---

## 3. Spesifikasi Detail Per Fitur

### F1 — Beranda Portal Pemohon (`web/src/app/page.tsx`)
1. **Hero Terstruktur:** Menampilkan judul kuat, penjelasan layanan satu pintu pengganti chat WhatsApp tersebar, 2 tombol CTA utama (`"Buat Request Desain"` → `/request` dan `"Cara Bikin Request"` → `/panduan`), tautan cepat `"Cek Status Permintaan"` → `/status`, serta kartu faktual *Ringkasan Layanan* di sisi kanan desktop.
2. **Alur Kerja 4 Tahap:** Visualisasi berurutan `1. Cek Panduan Brief` → `2. Kirim Form (GForm → XLSX)` → `3. Review & ACC Tim PR` → `4. Unduh Hasil di Google Drive` dilengkapi tautan langsung ke setiap rute terkait.
3. **Tabel SLA Resmi:** Membaca langsung dari `SLA_RULES` (`@/lib/constants`) dengan `tabular-nums`, disajikan sebagai kartu bertumpuk pada layar kecil (`< sm`) dan tabel formal pada `sm+`.
4. **Ringkasan Persiapan Pemohon:** 5 poin hal yang wajib disiapkan pemohon sebelum mengajukan beserta tautan langsung ke `/panduan` dan `/request`.

### F2 — Panduan Cara Bikin Request (`web/src/app/panduan/page.tsx` + `BriefChecklist.tsx`)
1. **Checklist Interaktif 5 Syarat Wajib (`BriefChecklist`):** Mencakup batas waktu SLA H-X, ukuran/rasio media, copywriting final, aset logo/foto resolusi tinggi dengan akses Drive terbuka, dan kontak PIC divisi. Menampilkan bilah progres ARIA (`role="progressbar"`), hitungan `X/5 (Y%)` dalam `font-mono tabular-nums`, tombol `"Tandai Semua Siap"` dan `"Reset"`, serta banner kesiapan dinamis (`aria-live="polite"`).
2. **Tabel Spesifikasi Ukuran Standar:** Memetakan seluruh 6 nilai enum `MEDIA_FORMATS` secara ketat (`Record<MediaFormat, MediaSpec>`) meliputi dimensi piksel/cm, rasio & mode warna (RGB/CMYK), minimal SLA, dan catatan teknis.
3. **Perbandingan Brief Lengkap vs Bermasalah:** Dua kartu berdampingan (`grid-cols-1 lg:grid-cols-2`) yang menampilkan contoh nyata brief yang cepat ACC vs brief bermasalah yang memicu status `Perlu Revisi Brief` lengkap dengan alasan evaluasinya.
4. **CTA Penutup:** Tombol utama `"Isi Form Request Sekarang"` menuju `/request`.

### F3 — Formulir Request Desain (`web/src/app/request/page.tsx` + `RequestForm.tsx`)
1. **Banner Informasi Mode Dummy Lokal:** Menjelaskan simulasi `GForm → XLSX Master` yang sinkron secara real-time dengan Cek Status dan Dashboard Tim PR. Jika variabel lingkungan `NEXT_PUBLIC_GFORM_URL` terisi, tombol eksternal `"Buka Google Form Asli"` otomatis tampil (`target="_blank" rel="noopener noreferrer"`).
2. **Tombol Pengujian Cepat:** Tombol `"Isi Contoh Data Cepat"` mengisi seluruh field dengan data brief realistis dan tanggal deadline otomatis `H+8` dari tanggal lokal agar penguji dapat memverifikasi alur penuh dalam beberapa detik.
3. **Cakupan Field & Validasi Inline:** Mencakup seluruh 10 properti `CreateRequestInput` (`division`, `requesterName`, `requesterContact`, `requesterEmail`, `title`, `mediaFormat`, `dimensionsNote`, `deadlineAt`, `copywriting`, `assetDriveUrl` opsional) dalam 3 kelompok logis bernomor (`01`, `02`, `03`).
   - Validasi sisi klien selaras dengan `web/src/lib/validation.ts` (email valid, WA 9–15 digit, judul ≥ 5 karakter, copywriting ≥ 15 karakter, tanggal tidak di masa lalu, dan URL `https://` bila `assetDriveUrl` diisi).
   - Peringatan non-blokir jika deadline yang dipilih lebih singkat dari rekomendasi SLA format media terkait.
   - Integrasi langsung ke `POST /api/requests`: error `400` (`{ error, errors }`) dipetakan ke pesan error per kolom dan memfokuskan kolom bermasalah pertama.
4. **Layar Konfirmasi Resmi (`201 Created`):** Menampilkan **Kode Tiket (`REQ-...`)** dalam `font-mono`, tombol `"Salin Kode Tiket"` dengan umpan balik `"Kode Tiket Tersalin"`, ringkasan data & timestamp submit (`formatDateTimeId`), `<StatusBadge status="Menunggu ACC" size="md" />`, tombol `"Cek Status Tiket Ini"` (`/status?q=<ticketId>`), dan tombol `"Ajukan Request Lain"`.

### F7 — Cek Status Antrean Publik (`web/src/app/status/page.tsx` + `PublicStatusTracker.tsx`)
1. **Keamanan Static Prerender Next.js 15:** `<PublicStatusTracker />` yang memanggil `useSearchParams()` dibungkus `<Suspense fallback={<CardSkeleton rows={4} />}>` di `web/src/app/status/page.tsx`.
2. **Integrasi API Publik & Privasi:** Memanggil `GET /api/requests?scope=public&q=&division=&status=` (ditambah `refresh=1` saat tombol `"Muat Ulang"` ditekan manual dan `AbortController` untuk mencegah *race condition*). Banner privasi menjelaskan secara eksplisit bahwa nomor WhatsApp dan email pribadi tidak ditampilkan.
3. **Pencarian & Filter:** Pencarian debounced (`240ms`) berdasarkan Kode Tiket, judul, atau nama pemohon; dropdown filter `DIVISIONS` dan `REQUEST_STATUSES`; sinkronisasi otomatis dengan query URL `?q=`, `?division=`, `?status=`; serta tombol `"Reset Semua Filter"`.
4. **Tampilan Responsif & Highlight Kontekstual:**
   - **Mobile (`360px`–`1023px`):** Kartu vertikal rapi berisi Kode Tiket mono, `StatusBadge`, judul, divisi & pemohon, format media, deadline + badge urgensi (`getDeadlineBadge`), PIC desainer, dan waktu masuk.
   - **Desktop (`1024px`–`1280px+`):** Tabel terstruktur 5 kolom dengan `tabular-nums`.
   - **Sorotan Revisi PR:** Kotak peringatan merah lembut (`#FEF2F2` / `#991B1B`) menampilkan `prNotes` secara menonjol ketika status tiket `Perlu Revisi Brief`.
   - **Aksi Unduh Hasil:** Tombol `"Buka Hasil Google Drive"` (`target="_blank" rel="noopener noreferrer"`) muncul otomatis saat status `Selesai` dan `gdriveResultUrl` berupa URL `http(s)://` yang valid.
5. **Cakupan State Data Penuh:** `loading` (`CardSkeleton`), `empty` (`EmptyState` dengan CTA `/request`), dan `error` (`ErrorState` dengan tombol `"Coba Lagi"`).

---

## 4. Audit Anti-Slop Craft (FigCraft Checklist)

- [x] **Zero Banned Clichés:** Tidak ada gradient ungu-indigo, glowing blobs, emoji bullet headers, atau angka KPI palsu.
- [x] **Optical Alignment:** Seluruh header & kontainer utama (`max-w-7xl px-4 sm:px-6 lg:px-8`) sejajar penuh dengan `Navbar` dan `Footer`.
- [x] **Concentric Radii:** Kartu luar `rounded-2xl` (`16px`) dengan sub-panel `rounded-xl` (`12px`) dan kontrol/tombol `rounded-lg` (`8px`).
- [x] **Tabular Numerals:** `tabular-nums` diterapkan pada Kode Tiket, progres checklist, aturan SLA, ukuran standar, counter karakter, tanggal deadline, dan timestamp.
- [x] **Aksesibilitas WCAG 2.2 AA+:** Landmark semantik (`<main>`, `<nav aria-label>`, `<section aria-labelledby>`, `<fieldset>/<legend>`, `<th scope="col">`), `aria-invalid`, `aria-describedby`, `aria-live`, keyboard `focus-visible`, kontras teks ≥ 4.5:1, dan target klik mobile `min-h-[44px]`.
