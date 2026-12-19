# Session 05 — Frontend Developer: Side 1 Portal Pemohon

- **Peran:** Frontend Developer — Side 1 Portal Pemohon (`Lutfiatul Munawarah`)
- **Proyek:** ReqPR - WEB (Cluster 1: PR — Request Publikasi yang Tercecer)
- **Status:** Selesai & Terverifikasi (`tsc --noEmit` dan `next build` lolos tanpa error)

---

## 1. Ringkasan Deliverable yang Dibuat

### Halaman Portal Pemohon (App Router — Tanpa Login)
1. `web/src/app/page.tsx` (**F1 — Beranda Portal Pemohon**):
   - Hero editorial berstruktur jelas dengan 2 tombol CTA utama (`"Buat Request Desain"` → `/request` dan `"Cara Bikin Request"` → `/panduan`), tautan cepat `"Cek Status Permintaan"` → `/status`, serta kartu *Ringkasan Layanan* faktual. Jarak klik dari `/` ke `/request` adalah **1 klik**.
   - Alur kerja 4 tahap (`1. Cek Panduan Brief` → `2. Kirim Form (GForm → XLSX)` → `3. Review & ACC Tim PR` → `4. Unduh Hasil di Google Drive`).
   - Tabel SLA resmi berbasis `SLA_RULES` dengan `tabular-nums` (responsif kartu mobile & tabel desktop).
   - Ringkasan 5 persiapan pemohon dengan tautan langsung ke `/panduan` dan `/request`.
2. `web/src/app/panduan/page.tsx` (**F2 — Panduan Cara Bikin Request**):
   - Memuat komponen interaktif `<BriefChecklist />` (5 syarat wajib brief + progres kesiapan real-time `tabular-nums`).
   - Tabel spesifikasi ukuran/rasio standar untuk seluruh 6 format `MEDIA_FORMATS`.
   - Perbandingan berdampingan **Contoh Brief Lengkap (Cepat ACC)** vs **Contoh Brief Bermasalah (Memicu Revisi Brief)**.
   - CTA jelas `"Isi Form Request Sekarang"` menuju `/request`.
3. `web/src/app/request/page.tsx` (**F3 — Formulir Request Desain**):
   - Memuat `<RequestForm />` bersama panel rujukan cepat SLA & tips brief di sisi kanan (desktop) / bawah (mobile).
4. `web/src/app/status/page.tsx` (**F7 — Cek Status Antrean Publik Tanpa Login**):
   - Membungkus `<PublicStatusTracker />` dalam `<Suspense fallback={<CardSkeleton rows={4} />}>` agar `useSearchParams()` aman saat static prerendering Next.js 15.

### Komponen Portal (`web/src/components/portal/`)
1. `web/src/components/portal/BriefChecklist.tsx`: Checklist 5 syarat wajib brief interaktif dengan ARIA `progressbar`, hitungan real-time `X/5 (Y%)`, aksi *Tandai Semua Siap* & *Reset*, dan CTA dinamis ke `/request`.
2. `web/src/components/portal/RequestForm.tsx`:
   - Banner info **Mode Dummy Lokal (Simulasi GForm → XLSX Master)** dan tombol eksternal opsional `"Buka Google Form Asli"` jika `NEXT_PUBLIC_GFORM_URL` terisi.
   - Tombol `"Isi Contoh Data Cepat"` dan `"Kosongkan"` untuk mempermudah pengujian.
   - Seluruh 10 field `CreateRequestInput` dengan validasi inline sisi klien yang selaras dengan `web/src/lib/validation.ts`, peringatan non-blokir jika deadline mepet SLA, penanganan error API `400`, serta layar konfirmasi resmi berisi **Kode Tiket (`REQ-...`)** monospace, tombol salin kode tiket, ringkasan + timestamp submit, `StatusBadge` awal (`Menunggu ACC`), `"Cek Status Tiket Ini"` (`/status?q=<ticketId>`), dan `"Ajukan Request Lain"`.
3. `web/src/components/portal/PublicStatusTracker.tsx`:
   - Memanggil `GET /api/requests?scope=public&q=&division=&status=` (dengan `refresh=1` pada tombol `"Muat Ulang"` manual dan dukungan `AbortController`).
   - Informasi privasi publik bahwa WA dan email pemohon disensor.
   - Pencarian debounced + filter Divisi (`DIVISIONS`) + filter Status (`REQUEST_STATUSES`), kartu responsif mobile (`360px`) & tabel terstruktur desktop (`1280px`), `StatusBadge`, deadline + badge urgensi (`getDeadlineBadge`), kotak sorotan catatan revisi PR (`Perlu Revisi Brief`), tombol `"Buka Hasil Google Drive"` (`rel="noopener noreferrer"`) saat `Selesai`, serta penanganan eksplisit `CardSkeleton`, `EmptyState` (CTA ke `/request`), dan `ErrorState` (`onRetry`).
4. `web/src/components/portal/index.ts`: Barrel export komponen portal.

### Dokumentasi
1. `roles/04-developer/03-dokumentasi-frontend-portal-pemohon.md`
2. `sessions/session-05-dev-frontend-portal/SESSION_SUMMARY.md`

---

## 2. Hasil Verifikasi Empiris

Dieksekusi langsung di `d:\BINUS\bncc\RND\web`:

- `npm run typecheck` (`tsc --noEmit`): **LULUS (exit code 0)**
- `npm run build` (`next build` — Next.js 15.5.31): **LULUS (exit code 0)**, seluruh rute Side 1 berhasil di-prerender statis tanpa error:
  - `○ /` (`181 B`, First Load JS `110 kB`)
  - `○ /panduan` (`128 B`, First Load JS `126 kB`)
  - `○ /request` (`128 B`, First Load JS `126 kB`)
  - `○ /status` (`128 B`, First Load JS `126 kB`)

---

## 3. Kepatuhan Batasan Kepemilikan & Prinsip FigCraft

- Seluruh perubahan strictly berada dalam batas direktori kepemilikan Sesi 05 (tidak memodifikasi backend API, kontrak tipe bersama, komponen shared, maupun halaman Side 2 PR).
- Mematuhi prinsip FigCraft: warm editorial surface (`bg-canvas`, `bg-surface-1`, `bg-surface-2`), aksen cobalt (`bg-accent`), `tabular-nums`, target klik mobile `min-h-[44px]`, tanpa gradient ungu-indigo, tanpa glowing blobs, dan tanpa emoji bullet headers.
