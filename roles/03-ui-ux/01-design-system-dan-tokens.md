# 01 — Design System & Design Tokens (`ReqPR - WEB`)

- **Proyek:** ReqPR - WEB — Cluster 1 (*PR: Request Publikasi yang Tercecer*)
- **Sesi:** Sesi 03 — UI/UX Design & Shared UI Foundation
- **Penanggung Jawab:** I Putu Agus Nanda Pratama & Rifqi Setya Perdana (UI/UX Designer)
- **Standar Acuan:** FigCraft Editorial Studio & WCAG 2.2 Level AA
- **Sinkronisasi Kode:** `web/src/app/globals.css`, `web/tailwind.config.ts`, `web/src/lib/constants.ts`, `web/src/types/ui.ts`

---

## 1. Aesthetic Direction & Visual Thesis

**ReqPR - WEB** adalah portal operasional dan meja redaksi publikasi internal organisasi (*Institutional Publication Desk*), bukan landing page pemasaran SaaS. Arah estetika yang ditetapkan adalah **Editorial Studio**: tenang, terstruktur, padat informasi tanpa sesak, dan langsung menuntun pemohon menuju pengiriman brief lengkap serta membantu tim PR melakukan triase antrean secara cepat.

### Pilar Arah Visual
1. **Permukaan Editorial Hangat (*Tinted Warm Neutrals*):** Menggunakan kanvas kertas hangat `#F8F7F4` (`bg-canvas`), kartu putih bersih `#FFFFFF` (`bg-surface-1`), dan bidang sekunder `#F1EFEA` (`bg-surface-2`) dengan pembatas tipis `#E4E1D9` (`border-line-subtle`). Menghindari hitam murni `#000000` di atas putih murni `#FFFFFF` untuk mengurangi kelelahan mata saat meninjau puluhan antrean desain.
2. **Aksen Tunggal Terkendali (*Restrained Cobalt*):** Warna aksen tunggal `#1D4ED8` (`accent`) hanya dipakai untuk aksi primer (*Buat Request*, *Submit*, *Simpan Perubahan*), indikator tab aktif, dan *focus ring* keyboard. Warna semantik lain dicadangkan ketat untuk 5 status alur kerja (`STATUS_META`) serta notifikasi galat.
3. **Hirarki Lewat Tipografi & Spasi, Bukan Kotak Berlebihan:** Pemisahan informasi dicapai melalui kontras bobot huruf, *tracking* rapat pada judul (`-0.02em`), angka tabular (`tabular-nums`), dan ritme spasi kelipatan `4px/8px`.
4. **Larangan Keras Anti-Slop (Zero Tolerance):**
   - **ZERO** gradasi ungu-indigo-sian khas template SaaS.
   - **ZERO** efek *glowing neon*, *floating blurred blobs*, atau *glassmorphism* berlebihan sebagai dekorasi.
   - **ZERO** ikon emoji sebagai bullet header di antarmuka produk (gunakan ikon vektor `lucide-react` 16px–20px dengan stroke konsisten).
   - **ZERO** kartu metrik fiktif atau grid 3-kolom dekoratif tanpa hierarki informasi nyata.

---

## 2. Tabel Token Warna & Audit Kontras WCAG 2.2 AA

Seluruh rasio kontras di bawah dihitung secara matematis menggunakan rumus luminansi relatif W3C WCAG 2.2 ($\frac{L_1 + 0.05}{L_2 + 0.05}$). Standar minimum: **teks normal $\ge 4.5:1$**, **teks besar / komponen UI non-teks (SC 1.4.11) $\ge 3.0:1$**.

### 2.1 Surface, Typography & Accent Tokens

| Kategori | CSS Variable (`globals.css`) | Tailwind Token | Hex | Pasangan Latar Uji | Rasio Kontras | Status WCAG 2.2 | Penggunaan |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: | :--- |
| Surface | `--bg-canvas` | `bg-canvas` | `#F8F7F4` | — | — | Base | Latar utama halaman (`html`, `body`) |
| Surface | `--bg-surface-1` | `bg-surface-1` | `#FFFFFF` | `#F8F7F4` (elevasi) | — | Surface | Kartu utama, header, tabel, form, modal |
| Surface | `--bg-surface-2` | `bg-surface-2` | `#F1EFEA` | `#FFFFFF` (elevasi) | — | Surface | Header tabel, chip netral, skeleton, hover |
| Teks | `--text-primary` | `text-ink` | `#18181B` | `#F8F7F4` (`canvas`) | **16.54:1** | AAA | Judul halaman, nilai KPI, teks utama |
| Teks | `--text-primary` | `text-ink` | `#18181B` | `#FFFFFF` (`surface-1`) | **17.72:1** | AAA | Label form, isi sel tabel, judul kartu |
| Teks | `--text-primary` | `text-ink` | `#18181B` | `#F1EFEA` (`surface-2`) | **15.42:1** | AAA | Teks aktif di atas permukaan sekunder |
| Teks | `--text-secondary` | `text-ink-secondary` | `#3F3F46` | `#F8F7F4` (`canvas`) | **9.75:1** | AAA | Subjudul, item navigasi, deskripsi tabel |
| Teks | `--text-secondary` | `text-ink-secondary` | `#3F3F46` | `#FFFFFF` (`surface-1`) | **10.44:1** | AAA | Paragraf isi, tautan footer, nama PIC |
| Teks | `--text-secondary` | `text-ink-secondary` | `#3F3F46` | `#F1EFEA` (`surface-2`) | **9.09:1** | AAA | Label chip pengguna PR, badge mode data |
| Teks | `--text-muted` | `text-ink-muted` | `#52525B` | `#F8F7F4` (`canvas`) | **7.22:1** | AAA | Teks bantu (*helper text*), timestamp |
| Teks | `--text-muted` | `text-ink-muted` | `#52525B` | `#FFFFFF` (`surface-1`) | **7.73:1** | AAA | Deskripsi `EmptyState`, caption kolom |
| Teks | `--text-muted` | `text-ink-muted` | `#52525B` | `#F1EFEA` (`surface-2`) | **6.73:1** | AA+ | Teks sekunder di atas header tabel |
| Aksen | `--accent-primary` | `bg-accent` / `text-accent` | `#1D4ED8` | `#FFFFFF` (teks putih di atas aksen) | **6.70:1** | AA+ | Tombol primer, monogram brand, focus ring |
| Aksen | `--accent-primary` | `text-accent` | `#1D4ED8` | `#F8F7F4` (`canvas`) | **6.26:1** | AA+ | Tautan teks interaktif di kanvas |
| Aksen | `--accent-primary` | `text-accent` | `#1D4ED8` | `#EFF6FF` (`accent-soft`) | **6.16:1** | AA+ | Tautan menu aktif di `Navbar` |
| Aksen | `--accent-hover` | `bg-accent-hover` | `#1E40AF` | `#FFFFFF` (teks putih di atas aksen) | **8.72:1** | AAA | State `:hover` & `:active` tombol primer |
| Aksen | `--accent-soft` | `bg-accent-soft` | `#EFF6FF` | `#1E40AF` (`accent-hover`) | **8.01:1** | AAA | Latar item navigasi aktif & sorotan info |
| Border | `--border-subtle` | `border-line-subtle` | `#E4E1D9` | `#FFFFFF` (dekoratif) | 1.31:1 | Hairline | Garis pemisah kartu, divider, baris tabel |
| Border | `--border-strong` | `border-line-strong` | `#C8C3B8` | `#FFFFFF` (struktur) | 1.76:1 | Struktural | Garis luar tombol sekunder & `EmptyState` |
| Border UI | *(Form border rule)* | `border-[#78736A]` / `border-[#71717A]` | `#78736A` | `#FFFFFF` (kontrol input) | **4.71:1** | AA (SC 1.4.11) | Batas kotak `<input>`, `<select>`, `<textarea>` |

> **Catatan SC 1.4.11 (Non-Text Contrast):** Garis `--border-subtle` (`#E4E1D9`) dan `--border-strong` (`#C8C3B8`) dikhususkan untuk pemisah struktural/dekoratif kartu yang sudah dibedakan lewat kontras permukaan atau bayangan teks. Untuk kontrol form (`input`, `select`, `textarea`, `checkbox`) dan tombol outline utama, gunakan batas `#78736A` (`4.71:1`) atau `#71717A` (`4.83:1`) pada state default/hover, dan `2px solid #1D4ED8` (`5.83:1`–`6.70:1`) pada state `focus-visible`.

### 2.2 Token Status Baku (`STATUS_META` di `web/src/lib/constants.ts`)

| Status Enum (`RequestStatus`) | Background | Teks (`text`) | Rasio Teks/Bg | Dot (`dotClass`) | Rasio Dot/Bg | Border | Makna Operasional |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| `Menunggu ACC` | `#FEF3C7` | `#92400E` | **6.37:1 (AA+)** | `#B45309` | **4.51:1 (AA)** | `#F59E0B/40` | Brief masuk antrean, menunggu triase PR |
| `Perlu Revisi Brief` | `#FEE2E2` | `#991B1B` | **6.80:1 (AA+)** | `#B91C1C` | **5.30:1 (AA)** | `#EF4444/40` | Brief belum lengkap; pemohon cek catatan PR |
| `Diterima (ACC)` | `#DBEAFE` | `#1E40AF` | **7.15:1 (AAA)** | `#1D4ED8` | **5.49:1 (AA)** | `#3B82F6/40` | Brief disetujui; memicu log email notifikasi ACC |
| `Diproses` | `#E0F2FE` | `#075985` | **6.59:1 (AA+)** | `#0369A1` | **5.17:1 (AA)** | `#0284C7/40` | Sedang dikerjakan PIC desainer PR |
| `Selesai` | `#DCFCE7` | `#166534` | **6.49:1 (AA+)** | `#15803D` | **4.57:1 (AA)** | `#22C55E/40` | Hasil final tersedia di tautan Google Drive PR |

### 2.3 Token Alert Galat & Peringatan Tenggat

| Elemen | Background | Foreground / Border | Rasio Kontras | Status WCAG 2.2 |
| :--- | :---: | :---: | :---: | :---: |
| Judul `ErrorState` | `#FEF2F2` | `#7F1D1D` | **9.16:1** | AAA |
| Pesan `ErrorState` | `#FEF2F2` | `#991B1B` | **7.60:1** | AAA |
| Ikon `ErrorState` | `#FEF2F2` | `#B91C1C` | **5.91:1** | AA+ |
| Tombol `Coba Lagi` (default) | `#FFFFFF` | Teks `#991B1B` / Border `#B91C1C` | **8.31:1 / 6.47:1** | AAA / AA+ |
| Tombol `Coba Lagi` (hover) | `#FEE2E2` | Teks `#991B1B` | **6.80:1** | AA+ |

---

## 3. Skala Tipografi (`Plus Jakarta Sans` + `JetBrains Mono`)

Font dimuat melalui `next/font/google` di `web/src/app/layout.tsx` (`--font-jakarta` dan `--font-mono`) dengan `display: "swap"` dan OpenType features `"cv02", "cv03", "cv04", "cv11"` untuk keterbacaan angka dan huruf yang tajam.

| Peran Tipografi | Family | Ukuran (Desktop / Mobile) | Line Height | Weight | Letter Spacing | Kelas Tailwind Standar | Pemakaian |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- | :--- |
| Display / Hero H1 | `font-sans` | `36px` / `28px` | `1.15` | `700` | `-0.025em` | `text-[28px] sm:text-4xl font-bold leading-[1.15] tracking-[-0.025em]` | Judul hero Portal (`/`) |
| Page Title H1 | `font-sans` | `28px` / `24px` | `1.20` | `700` | `-0.02em` | `text-2xl sm:text-[28px] font-bold leading-[1.2] tracking-[-0.02em]` | Judul halaman `/panduan`, `/request`, `/status`, `/pr`, `/pr/statistik` |
| Section H2 | `font-sans` | `20px` / `18px` | `1.30` | `600` | `-0.015em` | `text-lg sm:text-xl font-semibold leading-[1.3] tracking-[-0.015em]` | Judul blok section, drawer detail PR |
| Card Title H3 | `font-sans` | `16px` / `15px` | `1.40` | `600` | `-0.01em` | `text-[15px] sm:text-base font-semibold leading-[1.4] tracking-[-0.01em]` | Judul kartu request, `EmptyState`, grup form |
| Body Reguler | `font-sans` | `15px`–`16px` | `1.60` | `400` | `0em` | `text-[15px] leading-relaxed text-ink-secondary` | Paragraf panduan, penjelasan brief |
| UI Body / Table | `font-sans` | `14px` | `1.50` | `400` / `500` | `0em` | `text-sm leading-normal` | Item navigasi, input form, tombol, sel tabel |
| Micro / Caption | `font-sans` | `12px` | `1.40` | `500` | `+0.01em` | `text-xs font-medium` | `StatusBadge` sm, helper text, header kolom tabel |
| Mono Ticket ID | `font-mono` | `13px` / `12px` | `1.40` | `500` / `600` | `0em` | `font-mono text-xs sm:text-[13px] font-medium tabular-nums` | ID Tiket (`REQ-202612-001`), badge `Mode Data Dummy Lokal` |
| KPI Counter | `font-sans` | `28px`–`32px` | `1.10` | `700` | `-0.02em` | `text-3xl font-bold tabular-nums tracking-[-0.02em]` | Ringkasan jumlah antrean, persentase adopsi, median jam triase |

### Aturan Keterbacaan Prosa & Angka
- **Lebar Baris (*Prose Measure*):** Seluruh paragraf panduan, deskripsi `EmptyState`, pesan `ErrorState`, dan instruksi form dibatasi pada `55ch–70ch` (`max-w-[56ch]` hingga `max-w-[65ch]`).
- **Angka Tabular Wajib (`tabular-nums`):** Terapkan kelas `.tabular-nums` pada seluruh angka KPI, persentase, penghitung baris, tanggal/jam (`formatDateId`, `formatDateTimeId`), badge hitung mundur tenggat (`H-5`), dan nomor tiket agar kolom sejajar secara vertikal tanpa bergeser.

---

## 4. Grid Spasi `4px/8px` & Breakpoint Responsif

Seluruh padding, gap, margin vertikal, dan tinggi komponen mengikuti kisi ketat kelipatan `4px` (dengan ritme utama `8px`).

| Token Spasi | Nilai | Kelas Tailwind | Penggunaan Standar |
| :--- | :---: | :--- | :--- |
| `space-1` | `4px` | `gap-1`, `p-1` | Jarak mikro antar label dan sub-label |
| `space-1.5` | `6px` | `gap-1.5`, `py-1.5` | Jarak optik dot-ke-teks di `StatusBadge` `sm` |
| `space-2` | `8px` | `gap-2`, `p-2` | Jarak ikon-ke-label tombol, padding internal chip |
| `space-3` | `12px` | `gap-3`, `p-3` | Jarak antar elemen dalam baris filter atau form field |
| `space-4` | `16px` | `gap-4`, `p-4` | Padding kartu mobile, gutter luar mobile (`px-4`), jarak antar kartu grid |
| `space-5` | `20px` | `p-5` | Padding kartu standar desktop (`CardSkeleton`, `ErrorState`, kartu antrean) |
| `space-6` | `24px` | `gap-6`, `p-6` | Padding kontainer form/panel desktop, gutter tablet (`sm:px-6`) |
| `space-8` | `32px` | `gap-8`, `py-8` | Jarak antar section mayor, gutter desktop (`lg:px-8`) |
| `space-12` | `48px` | `py-12` | Padding vertikal `EmptyState` dan pemisah blok hero |
| `space-16` | `64px` | `h-16` | Tinggi tetap `Navbar` desktop & mobile |

### Sistem Breakpoint & Target Sentuh
- **Mobile (`360px – 767px`):** Layout 1 kolom (*stacked*), tabel beralih ke kartu antrean responsif tanpa scroll horizontal badan halaman (`overflow-x-hidden` tidak diperlukan jika lebar konten taat), menu navigasi menggunakan drawer hamburger.
- **Tablet (`768px – 1279px`):** Grid 2 kolom untuk kartu KPI/panduan, tabel tampil dengan kolom prioritas dan drawer detail untuk field lengkap.
- **Desktop (`>= 1280px`):** Kontainer pusat `max-w-7xl` (`1280px`), grid 12 kolom (mis. 8 kolom konten + 4 kolom ringkasan SLA pada `/request` dan `/panduan`), tabel penuh untuk `/status` dan `/pr`.
- **Target Sentuh Minimum:**
  - Semua tombol aksi, input form, dan tautan interaktif: **minimal `40px`** (`min-h-[40px]`).
  - Semua target navigasi mobile (brand link, tombol hamburger, link di mobile drawer, tombol keluar mobile): **minimal `44px × 44px`** (`min-h-[44px] min-w-[44px]`) memenuhi WCAG 2.2 SC 2.5.8 dan panduan ergonomis sentuh.

---

## 5. Aturan Radius Konsentris Matematis

Sudut bersarang harus memenuhi relasi konsentris agar tidak tampak terjepit (*pinched*) atau tidak sejajar secara optik:

$$R_{\text{outer}} = R_{\text{inner}} + P_{\text{container}}$$

Untuk kontainer dengan padding besar ($\ge 16\text{px}$), nilai $R_{\text{outer}}$ dikunci maksimal di `16px` (`rounded-2xl`) dan $R_{\text{inner}}$ disesuaikan proporsional di `8px` (`rounded-lg`) atau `12px` (`rounded-xl`) agar siluet editorial tetap tajam (bukan kapsul berlebihan).

| Kontainer Luar | Radius Luar | Padding Kontainer | Elemen Dalam | Radius Dalam | Rasio / Catatan Konsentris |
| :--- | :---: | :---: | :--- | :---: | :--- |
| Kartu Utama / Tabel / `EmptyState` | `16px` (`rounded-2xl`) | `20px–24px` (`p-5` / `p-6`) | Tombol aksi, Input form, Ikon tile | `8px` (`rounded-lg`) / `12px` (`rounded-xl`) | Tajam & seimbang secara optik |
| Banner `ErrorState` | `16px` (`rounded-2xl`) | `20px` (`p-5`) | Kotak ikon galat & tombol `Coba Lagi` | `8px` (`rounded-lg`) | Sudut sejajar di keempat sisi |
| Kartu Detail / Modal / Drawer | `16px` (`rounded-2xl`) | `24px` (`p-6`) | Sub-panel catatan PR (`bg-surface-2`) | `12px` (`rounded-xl`) | Sub-panel berisi tombol `rounded-lg` (`8px`) |
| Header `Navbar` (baris atas) | `0px` (full-bleed) | `12px` vertikal | Monogram brand, link nav, tombol PR | `8px` (`rounded-lg`) | Konsisten untuk seluruh kontrol bar |
| `StatusBadge` | `9999px` (`rounded-full`) | `4px 10px` / `6px 12px` | Titik indikator status (`dotClass`) | `9999px` (`rounded-full`) | Lingkaran di dalam kapsul penuh |
| Badge Mono (`Footer` / Ticket tag) | `6px` (`rounded-md`) | `4px 10px` | Teks monospace | — | Terbaca sebagai tag teknis, berbeda dari `StatusBadge` |

---

## 6. Aturan Komponen Bersama & Motion

### 6.1 Inventaris Komponen Shared (`web/src/components/shared/`)
Seluruh halaman (`F1`–`F10`) wajib memakai 4 modul komponen terpusat yang mematuhi kontrak `web/src/types/ui.ts`:

1. **`Navbar` (`Navbar.tsx`, `"use client"`):**
   - `variant="portal"` (default): Brand `ReqPR - WEB`, menu `Beranda` (`/`), `Panduan Brief` (`/panduan`), `Buat Request` (`/request`), `Cek Status` (`/status`), tombol sekunder `Dashboard PR` (`/pr`).
   - `variant="pr"`: Brand `ReqPR • Dashboard PR`, menu `Antrean Request` (`/pr`), `Statistik & Email Log` (`/pr/statistik`), tautan `Lihat Portal` (`/`), identitas `prUserName` (dengan proteksi `truncate`), dan tombol `Keluar` (`onLogout`).
   - Highlight aktif memakai `usePathname()` + `aria-current="page"`, dilengkapi menu hamburger mobile dengan target sentuh $\ge 44\text{px}$ dan penutupan otomatis saat perpindahan rute atau tombol `Escape`.
2. **`StatusBadge` (`StatusBadge.tsx`, Server-compatible):**
   - Menerima `status: RequestStatus` dan `size?: "sm" | "md"`, membaca langsung `STATUS_META[status]`, menampilkan indikator titik warna + label kontras $\ge 4.5:1$ dan `title` deskriptif.
3. **`StateFeedback` (`StateFeedback.tsx`, `"use client"`):**
   - `TableSkeleton({ rows })`: Skeleton tabel responsif (grid 12 kolom desktop, kartu bertumpuk mobile), `role="status"`, `aria-busy="true"`, nol pergeseran tata letak (zero CLS).
   - `CardSkeleton({ rows })`: Skeleton grid kartu 1/2/3 kolom dengan proporsi identik kartu data nyata.
   - `EmptyState({ title, description, actionLabel, actionHref, onAction })`: Panduan kosong editorial dengan `Link` Next.js atau `<button>` primer cobalt `min-h-[40px]`.
   - `ErrorState({ title, message, onRetry })`: Alert inline `role="alert"` berlatar merah lembut `#FEF2F2` dengan kontras teks `7.60:1`–`9.16:1` dan tombol `Coba Lagi` (`min-h-[40px]`).
4. **`Footer` (`Footer.tsx`, Server-compatible):**
   - Footer editorial ringkas menampilkan `ReqPR - WEB • Cluster 1`, tag `Mode Data Dummy Lokal`, dan tautan cepat ke `/panduan`, `/status`, dan `/pr` (seluruh tautan `min-h-[40px]`).

### 6.2 Aturan Motion & `prefers-reduced-motion`
- Properti animasi dibatasi pada perubahan ringan yang aman performa (`transition-colors`, `transform`, `opacity`).
- Durasi dan kurva standar: `150ms` (`120ms–220ms`) dengan kurva keluar cepat `cubic-bezier(0.2, 0, 0, 1)`.
- Aturan `@media (prefers-reduced-motion: reduce)` pada `web/src/app/globals.css` secara global menurunkan durasi animasi dan transisi (termasuk `animate-pulse` pada skeleton) menjadi `0.01ms` demi kenyamanan pengguna sensitif gerak.

---

## 7. Ringkasan Anti-Slop Craft Audit

- [x] Permukaan hangat berjenjang (`#F8F7F4` → `#FFFFFF` → `#F1EFEA`), nol hitam murni `#000000` di atas `#FFFFFF`.
- [x] Aksen tunggal Cobalt (`#1D4ED8`), nol gradasi ungu-indigo, nol neon glow/blobs.
- [x] Nol emoji sebagai bullet header atau hiasan komponen UI.
- [x] Seluruh rasio teks dan `StatusBadge` diverifikasi matematis $\ge 4.5:1$ (aktual `6.16:1` – `17.72:1`).
- [x] Tipografi eksplisit `Plus Jakarta Sans` + `JetBrains Mono` dengan `tabular-nums` dan batas prosa `55ch–70ch`.
- [x] Radius konsentris dan ritme spasi ketat `4px/8px`.
- [x] Target sentuh minimal `40px` untuk aksi dan `44px` untuk kontrol navigasi mobile, plus `focus-visible` outline `2px solid #1D4ED8`.
