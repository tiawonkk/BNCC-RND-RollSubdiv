# 02 — Wireframe & User Flow Specification (`ReqPR - WEB`)

- **Proyek:** ReqPR - WEB — Cluster 1 (*PR: Request Publikasi yang Tercecer*)
- **Sesi:** Sesi 03 — UI/UX Design & Shared UI Foundation
- **Penanggung Jawab:** I Putu Agus Nanda Pratama & Rifqi Setya Perdana (UI/UX Designer)
- **Cakupan Breakpoint:** Desktop (`>= 1280px`) dan Mobile (`>= 360px`)
- **Invarian Utama UX:** **Maksimal 2 klik dari Halaman Awal (`/`) menuju Form Request (`/request`)**, tanpa kewajiban login untuk pemohon.

---

## 1. Peta Rute & Arsitektur Informasi

| ID Fitur | Rute | Nama Halaman | Aktor Utama | Login | Shared Components | Kebijakan Data / Privasi |
| :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| **F1** | `/` | Portal Satu Pintu (Halaman Awal) | Seluruh Divisi | Tidak | `Navbar(portal)`, `StatusBadge`, `Footer` | Ringkasan publik & alur SLA |
| **F2** | `/panduan` | Panduan Brief, Contoh & SLA | Seluruh Divisi | Tidak | `Navbar(portal)`, `Footer` | Aturan `SLA_RULES` & template brief |
| **F3** | `/request` | Form Request Publikasi | Pemohon Divisi | Tidak | `Navbar(portal)`, `ErrorState`, `Footer` | Input `CreateRequestInput` → `REQ-YYYYMM-NNN` |
| **F7** | `/status` | Cek Status Antrean Publik | Seluruh Divisi | Tidak | `Navbar(portal)`, `StatusBadge`, `TableSkeleton`, `EmptyState`, `ErrorState`, `Footer` | **WAJIB `PublicDesignRequest`** (Nomor WA & Email disensor) |
| **Auth** | `/pr/login` | Masuk Dashboard Tim PR | Tim PR | Gerbang Auth | `Navbar(portal)`, `ErrorState`, `Footer` | Sesi Cookie/Auth Tim PR + kredensial demo dummy |
| **F4/F5/F6/F8** | `/pr` | Dashboard Antrean, Review & Ekspor PR | Tim PR | **Ya** | `Navbar(pr)`, `StatusBadge`, `TableSkeleton`, `EmptyState`, `ErrorState`, `Footer` | Data penuh `DesignRequest` + ekspor XLSX/CSV |
| **F9/F10** | `/pr/statistik` | Statistik Bulanan KPI & Email Log | Tim PR | **Ya** | `Navbar(pr)`, `StatusBadge`, `CardSkeleton`, `TableSkeleton`, `EmptyState`, `ErrorState`, `Footer` | `MonthlyStatsResponse` & `EmailNotificationLog` |

---

## 2. Diagram Alur Pengguna (*User Flow*)

### 2.1 Alur Pemohon Divisi Tanpa Login (`F1` → `F2` / `F3` → `F7`)

```mermaid
flowchart TD
    A["F1: Halaman Awal (/)"] -->|"1 Klik (CTA Hero / Navbar)"| C["F3: Form Request (/request)"]
    A -->|"1 Klik (CTA Panduan)"| B["F2: Panduan Brief & SLA (/panduan)"]
    B -->|"Klik ke-2 (CTA Lanjut Buat Request)"| C
    A -->|"1 Klik (Cek Status)"| F["F7: Cek Status Antrean (/status)"]

    C --> D{"Validasi Brief & Tenggat"}
    D -->|"Data belum valid"| C
    D -->|"Valid & Terkirim"| E["Konfirmasi Tiket (REQ-YYYYMM-NNN) + Salin ID"]
    E -->|"Klik Cek Status Tiket"| F

    F --> G["Cari ID Tiket / Filter Divisi & Status"]
    G --> H{"Status Permintaan"}
    H -->|"Perlu Revisi Brief"| I["Baca Catatan PR & Perbaiki Aset/Brief"]
    H -->|"Menunggu ACC / ACC / Diproses"| J["Pantau Progres & PIC Desainer"]
    H -->|"Selesai"| K["Buka Tautan Google Drive Desain Final"]
```

### 2.2 Alur Operasional Tim PR & Siklus Status 5-State (`Auth` → `F4/F5/F6/F8` → `F9/F10`)

```mermaid
flowchart LR
    L["Auth: Login Tim PR (/pr/login)"] -->|"Kredensial valid"| Q["F4: Antrean Terpusat (/pr)"]
    Q -->|"F8: Ekspor Data"| X["Unduh Master Antrean (.xlsx / .csv)"]
    Q -->|"Pilih Tiket"| R["F5: Drawer Review Brief"]

    R -->|"Brief belum lengkap"| S1["Status: Perlu Revisi Brief + Catatan PR"]
    R -->|"Brief layak"| S2["Status: Diterima (ACC) + Assign PIC"]
    S2 -->|"Otomatis"| M1["F10: Log Notifikasi Email (ACC)"]

    S2 -->|"Mulai pengerjaan"| S3["F6: Status Diproses (Figma/Canva)"]
    S3 -->|"Desain rampung + URL Drive valid"| S4["F6: Status Selesai + Link GDrive Final"]
    S4 -->|"Otomatis"| M2["F10: Log Notifikasi Email (Selesai)"]

    Q -->|"Menu Statistik"| ST["F9/F10: Statistik KPI, Workload PIC & Email Log (/pr/statistik)"]
```

---

## 3. Verifikasi Aturan Maksimal 2 Klik (`/` → `/request`)

Agar kebiasaan lama mengirim request secara tercecer lewat chat pribadi berhenti, pemohon tidak boleh dihadang login atau halaman perantara berlapis.

| Skenario Pemohon | Klik 1 | Klik 2 | Total Klik | Status Aturan |
| :--- | :--- | :--- | :---: | :---: |
| **Pemohon sudah siap brief (Jalur Cepat Hero)** | Klik tombol primer `Buat Request Desain` di Hero `/` → langsung buka `/request` | — | **1 Klik** | **Lulus ($\le 2$)** |
| **Pemohon lewat navigasi atas (Navbar)** | Klik menu `Buat Request` di `Navbar` → langsung buka `/request` | — | **1 Klik** | **Lulus ($\le 2$)** |
| **Pemohon baru yang ingin cek syarat SLA** | Klik tombol sekunder `Baca Panduan Brief` di Hero `/` → buka `/panduan` | Klik CTA `Lanjut Buat Request` di atas/bawah `/panduan` → buka `/request` | **2 Klik** | **Lulus ($\le 2$)** |

**Larangan Desain untuk Menjaga Aturan $\le 2$ Klik:**
- Tidak ada gerbang login/SSO sebelum `/request`.
- Tidak ada modal konfirmasi *"Apakah Anda sudah membaca panduan?"* yang memblokir transisi dari `/` ke `/request` (checklist singkat SLA disematkan langsung di sidebar/atas form `/request`).
- Tidak ada wizard multi-halaman terpisah; seluruh form `F3` berada pada satu halaman terstruktur dengan bagian (*fieldsets*) yang jelas.

---

## 4. Spesifikasi Layout Wireframe (Desktop `>= 1280px` & Mobile `>= 360px`)

### 4.1 `F1` — Halaman Awal / Portal Satu Pintu (`/`)

**Tujuan:** Menjadi pintu tunggal (*single source of truth*) yang langsung menjelaskan alur request, menampilkan ringkasan transparansi antrean, dan menyediakan CTA 1-klik ke `/request`.

#### Wireframe Desktop (`>= 1280px`, `max-w-7xl`, Grid 12 Kolom)
```text
+----------------------------------------------------------------------------------+
| Navbar (portal) | [PR] ReqPR - WEB | Beranda  Panduan  Buat Request  Cek Status | [Dashboard PR ->] |
+----------------------------------------------------------------------------------+
| HERO SPLIT (12 cols: 7 cols editorial copy + 5 cols live queue snapshot card)    |
|  [Tag Mono: Cluster 1 • Portal Resmi Divisi PR]                                  |
|  H1: Ajukan Request Publikasi PR Tanpa Login, Terpantau dari Satu Pintu          |
|  Sub: Standarisasi brief, SLA triase <= 12 jam kerja, hasil terarsip di Drive.   |
|  [CTA Primer Cobalt: Buat Request Desain ->]  [CTA Sekunder: Baca Panduan Brief] |
|                                                                                  |
|  Kanan (5 cols, bg-surface-1, rounded-2xl):                                      |
|  Ringkasan Antrean Saat Ini (tabular-nums)                                       |
|   - Menunggu ACC (n) | Diproses (n) | Selesai Bulan Ini (n)                      |
|   - 3 tiket terbaru (Ticket ID mono + Judul truncated + StatusBadge sm)          |
|   - Tautan bawah: "Lihat semua antrean di Cek Status ->"                         |
+----------------------------------------------------------------------------------+
| ALUR 4 LANGKAH (Grid 4 kolom horizontal, border-line-subtle, tanpa icon-slop)    |
|  01 Siapkan Brief & Aset | 02 Kirim Form F3 | 03 ACC & Proses PR | 04 Ambil Drive|
+----------------------------------------------------------------------------------+
| RINGKASAN SLA & ATURAN UTAMA (2 kolom: 7 cols tabel SLA_RULES | 5 cols callout)  |
|  Poster/Feed/Story: H-5 | Spanduk: H-7 | Paket Lengkap: H-10                     |
+----------------------------------------------------------------------------------+
| Footer | ReqPR - WEB • Cluster 1 | [Mode Data Dummy Lokal]   Panduan Status PR   |
+----------------------------------------------------------------------------------+
```

#### Wireframe Mobile (`>= 360px`, 1 Kolom, `px-4`)
- `Navbar` tinggi `64px`: Brand kiri, tombol Hamburger `44x44px` kanan.
- Hero menumpuk vertikal: Tag mono → H1 (`28px`) → deskripsi singkat → **CTA Primer `Buat Request Desain` lebar penuh (`w-full min-h-[44px]`)** → CTA Sekunder `Baca Panduan Brief` (`w-full min-h-[40px]`).
- Kartu Snapshot Antrean muncul langsung di bawah Hero dengan 3 angka ringkas dalam grid `grid-cols-3` (`tabular-nums`) dan daftar tiket terbaru vertikal.
- Alur 4 langkah dan tabel SLA tersusun vertikal (`space-y-3`) dengan pemisah hairline.

---

### 4.2 `F2` — Panduan Brief, Contoh & SLA (`/panduan`)

**Tujuan:** Mengurangi rasio status `Perlu Revisi Brief` dengan memberi contoh nyata brief yang lolos ACC, daftar ukuran media, dan tabel SLA.

#### Wireframe Desktop (`>= 1280px`, Grid 12 Kolom: 8 Kolom Konten + 4 Kolom Sticky Sidebar)
```text
+----------------------------------------------------------------------------------+
| Navbar (portal) — aktif: Panduan Brief                                           |
+----------------------------------------------------------------------------------+
| Header Halaman: H1 "Panduan Brief & SLA Publikasi PR" + subjudul max-w-[65ch]    |
+---------------------------------------------------+------------------------------+
| KONTEN UTAMA (8 cols)                             | STICKY PANEL (4 cols)        |
| 1. Tabel SLA Lead Time (SLA_RULES)                | Siap mengajukan desain?      |
|    - Kategori | Batas Pengajuan | Target Triase   | Checklist 4 poin wajib:      |
| 2. Panduan Format & Dimensi (6 MediaFormat)       |  [v] Copywriting final       |
|    - Tabel rapi: Format | Rasio/Ukuran | Catatan  |  [v] Tautan aset Drive       |
| 3. Perbandingan Brief: Contoh Baik vs Revisi      |  [v] Tenggat sesuai SLA      |
|    - 2 kolom berdampingan:                        |  [v] Kontak & email aktif    |
|      Kiri (hijau lembut): Contoh Brief Lolos ACC  |                              |
|      Kanan (merah lembut): Contoh Penyebab Revisi | [CTA Cobalt: Lanjut Buat     |
| 4. Aturan Akses Folder Google Drive Aset          |  Request ->] (Klik ke-2!)    |
+---------------------------------------------------+------------------------------+
| Footer                                                                           |
+----------------------------------------------------------------------------------+
```

#### Wireframe Mobile (`>= 360px`)
- Banner CTA ringkas `Lanjut Buat Request` muncul di bawah judul halaman (agar tetap cepat dicapai tanpa scroll panjang) **dan** di bagian akhir halaman.
- Tabel SLA & Format Media dirender sebagai kartu pasangan kunci-nilai (*key-value cards*) agar tidak memicu scroll horizontal.
- Perbandingan Contoh Baik vs Revisi menumpuk vertikal (Baik di atas, Revisi di bawah).

---

### 4.3 `F3` — Form Request Publikasi Tanpa Login (`/request`)

**Tujuan:** Pengajuan permintaan desain dalam satu halaman terstruktur dengan validasi inline yang jelas dan konfirmasi ID tiket permanen.

#### Wireframe Desktop (`>= 1280px`, Grid 12 Kolom: 8 Kolom Form + 4 Kolom Panel Ringkasan SLA)
```text
+----------------------------------------------------------------------------------+
| Navbar (portal) — aktif: Buat Request                                            |
+----------------------------------------------------------------------------------+
| Header: H1 "Buat Request Desain Publikasi" | Sub: Tanpa login, estimasi 3 menit  |
+---------------------------------------------------+------------------------------+
| FORM CARD (8 cols, bg-surface-1, rounded-2xl p-6) | PANEL INFO SLA (4 cols)      |
|                                                   | - Ringkasan H-5 / H-7 / H-10 |
| [Bagian 1: Identitas Pemohon]                     | - Pengingat: Nomor WA & email|
|  Divisi* (Select 8 DIVISIONS) | Nama Pemohon*     |   hanya tampil di Tim PR,    |
|  Kontak WhatsApp*             | Email Notifikasi* |   disensor di Cek Status F7. |
|                                                   | - Tautan ke /panduan         |
| [Bagian 2: Spesifikasi Publikasi]                 |                              |
|  Judul / Nama Acara* (full width)                 |                              |
|  Format Media* (Select 6 MEDIA_FORMATS)           |                              |
|  Catatan Ukuran / Dimensi* | Deadline* (date)     |                              |
|                                                   |                              |
| [Bagian 3: Copywriting & Aset]                    |                              |
|  Teks / Copywriting Final* (textarea min 4 baris) |                              |
|  Tautan Folder Aset Google Drive (opsional, URL)  |                              |
|                                                   |                              |
| [Action Bar]                                      |                              |
|  [ErrorState inline jika submit gagal]            |                              |
|  [Reset Form]         [Kirim Request Desain ->]   |                              |
+---------------------------------------------------+------------------------------+
| STATE SUKSES (menggantikan form setelah 201 Created):                            |
|  Kartu Konfirmasi: Ticket ID mono besar "REQ-202612-015" + [Salin ID Tiket]      |
|  Ringkasan divisi, judul, deadline, StatusBadge("Menunggu ACC")                  |
|  [Cek Status Tiket Ini -> (/status?q=REQ-...)]  [Buat Request Lainnya]           |
+----------------------------------------------------------------------------------+
```

#### Wireframe Mobile (`>= 360px`)
- Panel Info SLA diringkas menjadi kartu lipat (*collapsible disclosure* / `<details>`) di atas form agar fokus langsung ke field pertama.
- Seluruh field input 1 kolom penuh (`w-full min-h-[44px]` untuk kenyamanan pengetikan mobile, font-size minimal `16px` pada `<input>`/`<select>`/`<textarea>` untuk mencegah auto-zoom iOS Safari).
- Tombol `Kirim Request Desain` lebar penuh (`w-full min-h-[44px]`) berada paling bawah di atas `Reset Form`.

---

### 4.4 `F7` — Cek Status Antrean Tanpa Login (`/status`)

**Tujuan:** Memungkinkan seluruh divisi melacak status pengerjaan, catatan revisi PR, dan mengambil tautan desain final Google Drive **tanpa login** dan **tanpa membocorkan kontak pribadi pemohon**.

#### Wireframe Desktop (`>= 1280px`)
```text
+----------------------------------------------------------------------------------+
| Navbar (portal) — aktif: Cek Status                                              |
+----------------------------------------------------------------------------------+
| Header: H1 "Cek Status Antrean Desain" + Banner kecil Privasi Data               |
|  ("Kontak WhatsApp & email pemohon disembunyikan demi privasi.")                 |
+----------------------------------------------------------------------------------+
| TOOLBAR FILTER (bg-surface-1, rounded-2xl, p-4, flex-wrap gap-3)                 |
|  [Input Cari: ID Tiket / Judul / Nama Pemohon] [Filter Divisi] [Filter Status]   |
|  [Reset Filter]                                     Menampilkan 14 dari 14 tiket |
+----------------------------------------------------------------------------------+
| TABEL ANTREAN PUBLIK (bg-surface-1, rounded-2xl, overflow-hidden)                |
|  ID Tiket (mono) | Judul & Divisi | Format & Deadline | StatusBadge | PIC & Aksi |
|  ----------------+----------------+-------------------+-------------+----------- |
|  REQ-202612-014  | Poster ...     | Poster A3 • 24 Des| [Menunggu]  | Belum ada  |
|                  | Event & Act.   | H-5 (tabular-nums)|             | [Detail]   |
|  REQ-202612-001  | Poster WS...   | Poster A3 • 08 Des| [Selesai]   | Raka M.    |
|                  | Event & Act.   | Terselesaikan     |             | [GDrive->] |
+----------------------------------------------------------------------------------+
| DETAIL EXPAND / MODAL PUBLIK (ketika klik Detail):                               |
|  - Ticket ID, StatusBadge, Judul, Divisi, Pemohon (nama saja, TANPA WA/Email)    |
|  - Format, Dimensi, Copywriting, Deadline, PIC Desainer                          |
|  - Catatan Tim PR (prNotes) — disorot jika status "Perlu Revisi Brief"           |
|  - Tombol "Buka Hasil Desain (Google Drive)" bila status Selesai & URL tersedia  |
+----------------------------------------------------------------------------------+
```

#### Wireframe Mobile (`>= 360px`)
- Toolbar filter menumpuk: kotak pencarian penuh di atas, diikuti grid 2 kolom untuk `Filter Divisi` dan `Filter Status`.
- Tabel otomatis berganti menjadi **Daftar Kartu Antrean** (`space-y-3`):
  - Baris 1: Ticket ID (`font-mono`) kiri + `StatusBadge(sm)` kanan.
  - Baris 2: Judul (`line-clamp-2`) + Divisi (`text-ink-muted`).
  - Baris 3: Deadline + badge urgensi (`tabular-nums`) & PIC Desainer.
  - Baris 4: Catatan PR singkat (jika `Perlu Revisi Brief`) + tombol `Lihat Detail` / `Buka Google Drive` (`min-h-[40px] w-full`).

---

### 4.5 `Auth` — Halaman Login Tim PR (`/pr/login`)

**Tujuan:** Gerbang autentikasi ringan khusus Tim PR dengan kejelasan mode demo lokal.

#### Wireframe Desktop (`>= 1280px`) & Mobile (`>= 360px`)
```text
+----------------------------------------------------------------------------------+
| Navbar (portal)                                                                  |
+----------------------------------------------------------------------------------+
|                      Centered Card (max-w-md, mx-auto, my-12)                    |
|  +----------------------------------------------------------------------------+  |
|  | [PR] Masuk Dashboard Tim PR                                                |  |
|  | Akses khusus pengelolaan antrean, ACC brief, penugasan PIC, dan ekspor.    |  |
|  |                                                                            |  |
|  | [Tab/Toggle Mode Login: Kode Akses PR | Email & Kata Sandi]                |  |
|  |  Input Email / Kode Akses* (min-h-[44px])                                  |  |
|  |  Input Kata Sandi* (jika mode email)                                       |  |
|  |  [ErrorState inline jika kredensial salah]                                 |  |
|  |  [Tombol Primer Cobalt Full-Width: Masuk ke Dashboard PR (min-h-[44px])]   |  |
|  |                                                                            |  |
|  |  --- Kotak Info Mode Data Dummy Lokal (bg-surface-2, rounded-xl p-3.5) --- |  |
|  |  Kode Akses Demo: PR-CLUSTER1-2026                                         |  |
|  |  Email Demo: pr@reqpr.local • Sandi: PR-Cluster1-2026                      |  |
|  +----------------------------------------------------------------------------+  |
+----------------------------------------------------------------------------------+
| Footer                                                                           |
+----------------------------------------------------------------------------------+
```
- Pada Mobile (`>= 360px`): kartu mengisi lebar layar dengan padding luar `px-4` dan padding dalam `p-5`, tanpa pergeseran horizontal.

---

### 4.6 `F4/F5/F6/F8` — Dashboard Antrean & Review Tim PR (`/pr`)

**Tujuan:** Meja kerja harian Tim PR untuk triase brief (`F4`), ACC / minta revisi dengan catatan (`F5`), menugaskan PIC, mengubah status, menempelkan link hasil Google Drive (`F6`), serta ekspor rekap `.xlsx` / `.csv` (`F8`).

#### Wireframe Desktop (`>= 1280px`)
```text
+----------------------------------------------------------------------------------+
| Navbar (pr) | [PR] ReqPR • Dashboard PR | Antrean Request | Statistik | Portal | [Nama PR] [Keluar] |
+----------------------------------------------------------------------------------+
| HEADER DASHBOARD:                                                                |
|  Kiri: H1 "Antrean Request Publikasi" + info terakhir sinkron (tabular-nums)     |
|  Kanan (F8): [Ekspor CSV]  [Ekspor Excel (.xlsx) - Cobalt/Secondary]             |
+----------------------------------------------------------------------------------+
| STRIP RINGKASAN 5 STATUS (grid-cols-5 gap-3, klik langsung memfilter status):    |
|  [Menunggu ACC: 3] [Perlu Revisi: 2] [Diterima ACC: 2] [Diproses: 3] [Selesai: 4]|
+----------------------------------------------------------------------------------+
| FILTER BAR: [Cari Tiket/Judul/Pemohon] [Divisi] [PIC Desainer] [Urutkan Deadline]|
+----------------------------------------------------------------------------------+
| TABEL KERJA PR (12 kolom, dense editorial, tabular-nums):                        |
|  Tiket | Judul, Divisi & Kontak Pemohon | Deadline | StatusBadge | PIC | Kelola  |
|  ------+--------------------------------+----------+-------------+-----+-------- |
|  REQ-..| Judul + Divisi + Nama/WA       | 22 Des   | [Menunggu]  | -   | [Tinjau]|
+----------------------------------------------------------------------------------+
| SLIDE-OVER DRAWER / PANEL REVIEW (F5 & F6, lebar 520px di kanan):                |
|  - Header: Ticket ID mono + StatusBadge + tombol Tutup (44x44px)                 |
|  - Bagian Info Pemohon Lengkap (Nama, Divisi, WA, Email — khusus PR)             |
|  - Brief Lengkap: Format, Dimensi, Copywriting, Link Aset Drive (buka tab baru)  |
|  - Form Aksi PR:                                                                 |
|     * Status Baru (Select 5 status) + tombol cepat "ACC Brief" / "Minta Revisi"  |
|     * PIC Desainer (Select PR_DESIGNERS)                                         |
|     * Catatan Tim PR (Textarea — wajib diisi saat "Perlu Revisi Brief")          |
|     * Tautan Hasil Google Drive Final (URL — wajib valid saat "Selesai")         |
|     * Catatan kecil: "Status ACC & Selesai otomatis mencatat Log Notifikasi Email"|
|  - Footer Drawer: [Batal] [Simpan Perubahan ->]                                  |
+----------------------------------------------------------------------------------+
```

#### Wireframe Mobile (`>= 360px`)
- Tombol ekspor `CSV` dan `XLSX` berada pada baris grid 2 kolom (`min-h-[40px]`).
- Strip 5 status menjadi `grid-cols-2` (atau horizontal snap pill dengan indikator jelas, tinggi minimal `44px`) sehingga tidak terpotong.
- Tabel antrean berubah menjadi kartu kerja PR yang memuat nama + kontak pemohon, status badge, PIC, dan tombol penuh `Tinjau & Perbarui` (`min-h-[44px]`).
- Drawer Review `F5/F6` membuka penuh layar (*full-screen sheet*) dengan header sticky dan tombol `Simpan Perubahan` sticky di bawah.

---

### 4.7 `F9/F10` — Statistik Bulanan, Workload PIC & Email Log (`/pr/statistik`)

**Tujuan:** Evaluasi kinerja SLA tim PR secara objektif (`MonthlyStatsResponse`) dan audit transparansi notifikasi email otomatis (`EmailNotificationLog`).

#### Wireframe Desktop (`>= 1280px`)
```text
+----------------------------------------------------------------------------------+
| Navbar (pr) — aktif: Statistik & Email Log                                       |
+----------------------------------------------------------------------------------+
| Header: H1 "Statistik Bulanan & Log Notifikasi Email" + Badge Mode Data          |
+----------------------------------------------------------------------------------+
| KPI CARDS (F9, grid-cols-4 gap-4, semua angka tabular-nums):                     |
|  1. Adopsi ReqPR-WEB       | 2. Median Waktu Triase | 3. Arsip GDrive Valid      | 4. Ketepatan Deadline |
|     85.7% (Target >= 80%)  |    4.2 jam (<= 12 jam) |    100% (Target 100%)      |    90.0% (n/m selesai)|
+----------------------------------------------------------------------------------+
| ANALITIK 2 KOLOM (grid-cols-12 gap-6):                                           |
|  Kiri (7 cols): Breakdown Permintaan per Divisi (byDivision)                     |
|   - Horizontal bar proporsional (Cobalt + Hijau) + tabel angka Total/Proses/Done |
|  Kanan (5 cols): Distribusi Beban Kerja PIC (byPic)                              |
|   - Daftar PR_DESIGNERS: Aktif | Selesai | Total (tabular-nums)                  |
+----------------------------------------------------------------------------------+
| TABEL LOG NOTIFIKASI EMAIL OTOMATIS (F10, full width, rounded-2xl):              |
|  Filter trigger: [Semua] [Diterima (ACC)] [Selesai]                              |
|  Waktu Kirim (mono) | Tiket | Penerima & Email | Trigger Badge | Subjek & Preview|
|  -------------------+-------+------------------+---------------+---------------- |
|  19 Des 14:00       | REQ-..| Nadia (nadia@..) | [Diterima ACC]| Subjek + mode   |
+----------------------------------------------------------------------------------+
| Footer                                                                           |
+----------------------------------------------------------------------------------+
```

#### Wireframe Mobile (`>= 360px`)
- Kartu KPI 4 buah menumpuk dalam `grid-cols-1 sm:grid-cols-2` dengan angka besar `tabular-nums` dan baris target pembanding jelas di bawahnya.
- Seksi `Breakdown per Divisi` dan `Beban Kerja PIC` menumpuk vertikal dengan bar proporsi `100%` lebar kartu.
- Log Notifikasi Email (`F10`) tampil sebagai daftar kartu kronologis (Waktu + Trigger `StatusBadge` di atas, Tiket + Penerima + Subjek & Preview isi di bawah, plus tag `DUMMY_LOG` / `SMTP_READY`).
