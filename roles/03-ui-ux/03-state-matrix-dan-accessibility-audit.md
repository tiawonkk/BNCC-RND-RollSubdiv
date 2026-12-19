# 03 — State Matrix & Accessibility / Anti-Slop Audit (`ReqPR - WEB`)

- **Proyek:** ReqPR - WEB — Cluster 1 (*PR: Request Publikasi yang Tercecer*)
- **Sesi:** Sesi 03 — UI/UX Design & Shared UI Foundation
- **Penanggung Jawab:** I Putu Agus Nanda Pratama & Rifqi Setya Perdana (UI/UX Designer)
- **Standar Verifikasi:** WCAG 2.2 Level AA & FigCraft Anti-Slop Quality Bar

---

## 1. Matriks State Komponen Kunci

Setiap komponen interaktif dan tampilan data di `ReqPR - WEB` wajib mendefinisikan seluruh state di bawah agar tidak terjadi *dead-end UI*, lonjakan tata letak (*CLS*), atau teks terpotong tak terbaca.

### 1.1 Komponen Shared (`web/src/components/shared/`)

| Komponen | `default` | `hover` | `active` | `focus-visible` | `disabled` | `loading` | `empty` | `error` | `overflow` |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`Navbar` (`portal` & `pr`)** | Header sticky `h-16`, latar `bg-surface-1/95`, border bawah `line-subtle`. Link aktif: `bg-accent-soft text-accent font-semibold` + `aria-current="page"`. | Link inaktif: `bg-surface-2 text-ink`. Brand icon: `bg-accent-hover`. Tombol Keluar: tint merah `#FEF2F2` teks `#991B1B`. | Link/tombol: `bg-line-subtle/60` atau `#FEE2E2` (Keluar). | Outline global `2px solid #1D4ED8` dengan `outline-offset: 2px`. | N/A (navigasi selalu aktif; tombol `Keluar` opsional saat `onLogout` tidak diteruskan). | N/A (render instan SSR/hydration, tanpa lonjakan tinggi karena `h-16` tetap). | Jika `prUserName` kosong di variant `pr`, chip nama disembunyikan rapi. | N/A | `brandLabel` & `prUserName` memakai `truncate` + `max-w-[180px]` + atribut `title` agar header tidak pernah patah 2 baris. |
| **`StatusBadge` (`sm` / `md`)** | Pill `rounded-full` dengan dot indikator + label sesuai `STATUS_META[status]`, kontras $\ge 4.5:1$. | Non-interaktif (menampilkan tooltip native via atribut `title={meta.description}`). | N/A | N/A (bila dibungkus tombol filter, focus ring di tombol pembungkus). | N/A | Diganti pill skeleton `h-6 w-24 rounded-full bg-surface-2` pada `TableSkeleton` / `CardSkeleton`. | Tidak berlaku (wajib 1 dari 5 enum `RequestStatus`). | TypeScript ketat mencegah status di luar enum. | `max-w-full whitespace-nowrap` dengan `truncate` pada teks agar tetap rapi di layar `360px`. |
| **`TableSkeleton` & `CardSkeleton`** | — | Non-interaktif (`pointer-events` normal tanpa tombol). | N/A | N/A | N/A | Blok `bg-surface-2 animate-pulse` menyamai dimensi tabel/kartu nyata (`role="status"`, `aria-busy="true"`, teks `sr-only`). | N/A | Diganti `ErrorState` saat fetch gagal. | Jumlah baris dikunci aman (`clamp 1..20` tabel, `1..12` kartu); layout mobile otomatis beralih ke stacked rows. |
| **`EmptyState`** | Kartu `rounded-2xl border-dashed border-line-strong bg-surface-1 py-12 px-6`, ikon `Inbox`, judul + deskripsi (`max-w-[56ch]`). | Tombol aksi primer berubah ke `bg-accent-hover`. | Tombol aksi mempertahankan kontras `8.72:1`. | Focus ring `2px solid #1D4ED8` pada `Link` atau `button`. | N/A | Diganti `TableSkeleton` / `CardSkeleton` selama fetch berjalan. | **State inti** — memberi instruksi jelas & 1 aksi pemulihan (`actionHref` atau `onAction`). | Tidak dipakai untuk galat jaringan (gunakan `ErrorState`). | Judul & deskripsi otomatis membungkus (*wrap*) rapi hingga lebar `360px`. |
| **`ErrorState`** | Alert inline `role="alert"` `bg-[#FEF2F2] border-[#FCA5A5]`, ikon `AlertCircle` `#B91C1C`, judul `#7F1D1D`, pesan `#991B1B`. | Tombol `Coba Lagi`: `bg-[#FEE2E2]` (kontras `6.80:1`). | Tombol `Coba Lagi`: `bg-[#FECACA]`. | Focus ring `2px solid #1D4ED8` pada tombol `Coba Lagi`. | Bila `onRetry` tidak diberikan, tombol tidak dirender. | Saat retry dipicu oleh parent, komponen diganti skeleton atau tombol parent masuk mode loading. | N/A | **State inti** — `aria-live="assertive"` untuk pembaca layar. | Pesan dibatasi `max-w-[65ch]`, `min-w-0` di flex container, tombol `Coba Lagi` `w-full` di mobile & `w-auto` di desktop. |
| **`Footer`** | Bar `border-t border-line-subtle bg-surface-1`, label cluster + tag mono `Mode Data Dummy Lokal` + 3 tautan cepat. | Tautan cepat: `bg-surface-2 text-accent`. | Tautan mempertahankan kontras `6.16:1+`. | Focus ring `2px solid #1D4ED8`. | N/A | Statis SSR, zero CLS. | N/A | N/A | `flex-col` di mobile (`>= 360px`) dan `md:flex-row` di desktop; tautan menggunakan `flex-wrap`. |

### 1.2 Komponen Interaktif Halaman (`Portal` & `Dashboard PR`)

| Komponen | `default` | `hover` | `active` | `focus-visible` | `disabled` | `loading` | `empty` | `error` | `overflow` |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Primary Button (Cobalt)** | `bg-accent text-white min-h-[40px] px-4 rounded-lg font-medium` (`6.70:1`). | `bg-accent-hover` (`8.72:1`). | `bg-accent-hover translate-y-[0.5px]`. | `outline: 2px solid #1D4ED8; outline-offset: 2px`. | `opacity-50 cursor-not-allowed pointer-events-none`. | Ikon spinner + label aksi (*"Mengirim..."* / *"Menyimpan..."*), `aria-busy="true"`, `disabled`. | N/A | N/A (error muncul di `ErrorState` inline terdekat). | `whitespace-nowrap` atau `text-center` aman pada tombol `w-full` mobile. |
| **Secondary Button (Hairline)** | `bg-surface-1 border border-line-strong text-ink min-h-[40px] px-3.5 rounded-lg`. | `bg-surface-2 border-ink-muted`. | `bg-line-subtle/60`. | `2px solid #1D4ED8`. | `opacity-50 cursor-not-allowed`. | Spinner kecil + teks status, `disabled`. | N/A | N/A | Lebar menyesuaikan teks; pada mobile grup aksi disusun `w-full` / `flex-wrap`. |
| **Form Controls (`input`, `select`, `textarea`, `date`, `url`)** | `bg-surface-1 border border-[#78736A] text-ink min-h-[44px] px-3.5 rounded-lg text-base sm:text-sm` (kontras border `4.71:1`). | `border-ink`. | `border-accent`. | `border-accent outline-2 outline-accent`. | `bg-surface-2 text-ink-muted border-line-subtle cursor-not-allowed`. | Readonly/disabled saat form sedang disubmit. | Placeholder bernada `#52525B` (`>= 4.5:1`), tidak menggantikan `<label>` permanen. | Border `#B91C1C`, `aria-invalid="true"`, `aria-describedby` mengarah ke pesan merah `#991B1B` tepat di bawah field. | URL Drive panjang memakai `overflow-x-auto` alami di input; textarea `resize-y min-h-[112px]`. |
| **Queue Table (F7 & F4)** | Baris `bg-surface-1 divide-y divide-line-subtle`, header `bg-surface-2/70 text-xs uppercase tracking-wide text-ink-muted`. | Baris: `hover:bg-canvas/80`. | Baris dipilih (drawer terbuka): `bg-accent-soft/50`. | Focus ring pada tombol `Detail` / `Tinjau` di tiap baris. | N/A | Tampilkan `<TableSkeleton rows={6} />`. | Tampilkan `<EmptyState />` (bedakan *belum ada data* vs *hasil filter kosong* dengan tombol `Reset Filter`). | Tampilkan `<ErrorState onRetry={...} />`. | Judul memakai `line-clamp-2 max-w-[320px]`; URL Drive dirender sebagai tombol tautan aman (*"Buka Drive"*) bukan string mentah; di `< 768px` beralih ke kartu vertikal. |
| **KPI Metric Cards (F1 & F9)** | Kartu `bg-surface-1 border border-line-subtle rounded-2xl p-5`, angka `tabular-nums`. | Statis (atau `hover:border-line-strong` bila kartu berfungsi sebagai tombol filter status di `/pr`). | Filter status aktif di `/pr`: `border-accent bg-accent-soft/40`. | `2px solid #1D4ED8` jika interaktif. | N/A | Tampilkan `<CardSkeleton rows={4} />`. | Nilai `0` ditampilkan jujur (`0`, `0%`, atau `-` untuk median bila belum ada data triase). | Tampilkan `<ErrorState />` pada kontainer statistik. | Label KPI membungkus maksimal 2 baris; angka tetap satu baris `tabular-nums`. |

---

## 2. Pengendalian Edge Cases & Overflow Data

1. **Judul Publikasi Sangat Panjang (`> 90` karakter):**
   - Pada tabel desktop dan kartu mobile, judul dibatasi `line-clamp-2` disertai `title={req.title}` sehingga tinggi baris stabil. Judul penuh selalu tampil tanpa pemotongan di drawer/modal detail.
2. **Tautan Google Drive Sangat Panjang (`assetDriveUrl` & `gdriveResultUrl`):**
   - Tidak pernah merender string URL mentah di dalam sel tabel atau kartu sempit (mencegah kerusakan lebar viewport `360px`). Gunakan tombol tautan pendek `"Buka Folder Aset"` / `"Buka Desain Final"` dengan `target="_blank" rel="noopener noreferrer"`.
3. **Nama Divisi / Pemohon / PIC Panjang:**
   - Pada `Navbar` (`prUserName`), batasi `max-w-[180px] truncate` dengan `title={prUserName}`. Pada sel tabel, gunakan `min-w-0` pada induk flex agar truncation bekerja konsisten.
4. **Layar Mobile Sempit (`360px`):**
   - Tidak ada elemen dengan lebar tetap melebihi `328px` (lebar konten dalam `px-4`). Seluruh kontrol filter dan grup tombol aksi berlipat (`flex-wrap` atau `grid-cols-1`) sehingga **horizontal scroll pada `body` = 0px**.
5. **Privasi `PublicDesignRequest` di `F7` (`/status`):**
   - Antarmuka `/status` hanya menerima tipe `PublicDesignRequest` (field `requesterContact` dan `requesterEmail` tidak ada di payload maupun DOM), dilengkapi catatan eksplisit agar pemohon percaya diri mengisi data asli pada `F3`.

---

## 3. Checklist Audit Aksesibilitas WCAG 2.2 Level AA

| Kriteria WCAG 2.2 | Target Standar | Implementasi & Verifikasi di `ReqPR - WEB` | Status |
| :--- | :--- | :--- | :---: |
| **1.1.1 Non-text Content** | Ikon dekoratif disembunyikan dari screen reader; tombol ikon punya label. | Seluruh ikon `lucide-react` & dot `StatusBadge` memakai `aria-hidden="true"`. Tombol hamburger memakai `aria-label` dinamis (*Buka/Tutup menu navigasi*). | **PASS** |
| **1.3.1 Info & Relationships** | Landmark HTML semantik dan asosiasi label form. | `<header>`, `<nav aria-label="...">`, `<main>`, `<footer>`, `<section>`, serta struktur heading berurutan (`h1` → `h2` → `h3`). | **PASS** |
| **1.4.1 Use of Color** | Status tidak hanya dibedakan warna. | `StatusBadge` selalu memadukan warna latar + dot indikator + teks label baku (`Menunggu ACC`, `Perlu Revisi Brief`, dst.). | **PASS** |
| **1.4.3 Contrast (Minimum)** | Teks normal $\ge 4.5:1$. | Terverifikasi matematis: `ink` (`15.42–17.72:1`), `ink-secondary` (`9.09–10.44:1`), `ink-muted` (`6.73–7.73:1`), tombol Cobalt (`6.70:1`), seluruh 5 `StatusBadge` (`6.37–7.15:1`), `ErrorState` (`7.60–9.16:1`). | **PASS** |
| **1.4.10 Reflow** | Bebas scroll horizontal pada lebar `320px–360px`. | Navbar mobile drawer, tabel beralih ke kartu responsif di `< 768px`, form 1 kolom penuh. | **PASS** |
| **1.4.11 Non-text Contrast** | Komponen UI & indikator grafis $\ge 3.0:1$. | Dot pada semua 5 `StatusBadge` (`4.51–5.49:1`), ikon `ErrorState` (`5.91:1`), border tombol `Coba Lagi` (`6.47:1`), border input standar (`#78736A`, `4.71:1`), focus ring `#1D4ED8` (`5.83–6.70:1`). | **PASS** |
| **2.1.1 Keyboard & 2.1.2 No Keyboard Trap** | Semua fungsi dapat diakses keyboard tanpa jebakan fokus. | Semua tautan & tombol memakai elemen native `<Link>` / `<button>`. Drawer mobile `Navbar` dapat ditutup dengan tombol `Escape`. | **PASS** |
| **2.4.7 & 2.4.11 Focus Visible** | Fokus keyboard selalu terlihat jelas. | Aturan global `*:focus-visible { outline: 2px solid var(--accent-primary); outline-offset: 2px; }` aktif di `globals.css`. | **PASS** |
| **2.5.8 Target Size (Minimum)** | Target klik memadai (minimal `24px`, target produk $\ge 40px$–`44px`). | Seluruh tombol aksi `min-h-[40px]`; seluruh link drawer mobile, hamburger, dan brand link `Navbar` menggunakan `min-h-[44px]`. | **PASS** |
| **4.1.3 Status Messages** | Perubahan status loading/error diumumkan tanpa memindahkan fokus paksa. | `TableSkeleton` & `CardSkeleton` memakai `role="status" aria-live="polite" aria-busy="true"`; `ErrorState` memakai `role="alert" aria-live="assertive"`. | **PASS** |
| **2.3.3 Animation from Interactions** | Hormati preferensi pengurangan gerak. | `@media (prefers-reduced-motion: reduce)` aktif global pada `globals.css`. | **PASS** |

---

## 4. Checklist Audit Anti-Slop FigCraft

| Item Pemeriksaan FigCraft | Bukti Verifikasi | Status |
| :--- | :--- | :---: |
| **Zero Purple-to-Indigo Gradients** | Tidak ada kelas `bg-gradient-*`, warna ungu, atau indigo di seluruh token dan komponen `shared/`. | **PASS** |
| **Zero Glowing Blobs / Neon Shadows** | Tidak ada `blur-3xl`, bayangan neon berwarna, atau latar dekoratif abstrak. | **PASS** |
| **Zero Emoji Bullet Headers di UI Produk** | Seluruh komponen memakai ikon monokrom/semantik `lucide-react` dan tipografi bersih. | **PASS** |
| **Tinted Warm Neutrals (No Raw `#000000` on `#FFFFFF`)** | Kanvas `#F8F7F4`, permukaan `#FFFFFF` / `#F1EFEA`, tinta `#18181B` / `#3F3F46` / `#52525B`. | **PASS** |
| **Concentric Radii & `4px/8px` Spatial Rhythm** | Kartu `rounded-2xl` (`16px`) dengan elemen dalam `rounded-lg` (`8px`) / `rounded-xl` (`12px`), spasi ketat `4px/8px`. | **PASS** |
| **Optical Alignment & `tabular-nums`** | Baseline ikon-teks sejajar (`inline-flex items-center`), angka metrik & tabel menggunakan `tabular-nums`. | **PASS** |
| **Single-File Type Compliance (`types/ui.ts`)** | `Navbar`, `StatusBadge`, `TableSkeleton`, `CardSkeleton`, `EmptyState`, `ErrorState`, dan `Footer` 100% sesuai kontrak tipe `web/src/types/ui.ts`. | **PASS** |
