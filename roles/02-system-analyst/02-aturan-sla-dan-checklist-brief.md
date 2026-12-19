# Aturan SLA, Checklist Wajib Brief, dan Standar Media Publikasi

- **Proyek:** ReqPR - WEB (Cluster 1 — PR: Request Publikasi yang Tercecer)
- **Peran:** System Analyst (Christian Immanuel Valerio & Dewi Salsabila Ramadhani)
- **Acuan Konstanta:** `SLA_RULES` dan `MEDIA_FORMATS` pada `web/src/lib/constants.ts`

Dokumen ini menetapkan standar operasional pengajuan materi desain dan publikasi antara divisi pengaju dengan tim PR. Seluruh ketentuan di bawah berlaku sebagai dasar penilaian saat triage (`Menunggu ACC` -> `Diterima (ACC)` atau `Perlu Revisi Brief`).

---

## 1. Ketentuan Service Level Agreement (SLA)

### 1.1 Tabel Tenggat Waktu Pengajuan (*Lead Time*) & Respon Triage

| Kategori Permintaan | Format Media Tercakup (`MEDIA_FORMATS`) | Batas Minimal Pengajuan (*Lead Time*) | Target Respon Triage ACC |
| :--- | :--- | :--- | :--- |
| **Poster / Feed / Story Tunggal** | `Poster Acara (A3 / 4:5)`, `Feed Instagram (4:5 / 1:1)`, `Instagram Story (9:16)`, `Pengumuman Resmi (PDF / 4:5)` | **Minimal H-5 hari kerja** sebelum tanggal publikasi/cetak | **Maks. 12 jam kerja** sejak `Timestamp Submit` |
| **Spanduk / Banner Cetak** | `Spanduk / Banner (Landscape)` | **Minimal H-7 hari kerja** sebelum tanggal serah ke percetakan | **Maks. 12 jam kerja** sejak `Timestamp Submit` |
| **Paket Publikasi Lengkap (Multi-Format)** | `Paket Publikasi Lengkap` (kombinasi >= 3 format, misal Poster + Feed + Story) | **Minimal H-10 hari kerja** sebelum tanggal publikasi pertama | **Maks. 12 jam kerja** sejak `Timestamp Submit` |

### 1.2 Definisi Hari Kerja & Jam Kerja Operasional
- **Hari Kerja:** Senin hingga Jumat, tidak termasuk hari libur nasional dan cuti bersama kalender resmi.
- **Jam Kerja Triage PR:** `09.00–17.00 WIB` (8 jam kerja per hari) *[Standar operasional awal — dapat disesuaikan pada rapat kickoff tim PR jika jam operasional organisasi berbeda]*.
- **Konsekuensi Perhitungan 12 Jam Kerja:** Pengajuan yang masuk pada Jumat pukul `16.00 WIB` memiliki sisa 1 jam kerja pada hari Jumat dan 11 jam kerja lanjutan pada hari Senin–Selasa (batas akhir Selasa pukul `12.00 WIB`).

### 1.3 Aturan Jeda SLA (*SLA Clock Pause*) dan Pengajuan Mendesak (*Urgent*)
1. **Jeda saat `Perlu Revisi Brief`:** Apabila brief dikembalikan dengan status `Perlu Revisi Brief`, hitungan waktu pengerjaan tim PR berhenti sementara. Tenggat *lead time* (`H-5`/`H-7`/`H-10`) dihitung ulang sejak seluruh revisi brief dinyatakan lengkap oleh tim PR.
2. **Pengajuan di Bawah *Lead Time* (*Urgent*):** Formulir tetap dapat dikirim melalui `ReqPR - WEB`, namun sistem menandai tiket dengan indikator mendesak (`H-2` atau kurang). Tim PR tidak wajib menjamin penyelesaian tepat waktu tanpa persetujuan langsung dari Koordinator PR; jika disetujui, catatan kesepakatan wajib ditulis pada kolom `PR Notes`.
3. **Batas Revisi Desain Pasca-ACC:** Revisi minor (salah eja, penyesuaian kontras/tata letak) maksimal 2 kali putaran. Perubahan konsep total atau penggantian narasumber/tanggal setelah desain diproses diperlakukan sebagai penyesuaian tenggat waktu baru.

---

## 2. Checklist Wajib Brief (Pemohon & Triage PR)

Sebelum menekan tombol kirim (bagi pemohon) dan sebelum mengubah status menjadi `Diterima (ACC)` (bagi tim PR), **seluruh 7 butir berikut wajib terverifikasi**:

| No | Aspek Verifikasi | Kriteria Lulus (Wajib Terpenuhi) | Status Jika Gagal |
| :---: | :--- | :--- | :--- |
| 1 | **Identitas & Kanal Kontak Valid** | Divisi sesuai daftar resmi, nama jelas, nomor WA/ID chat aktif, dan alamat email valid (untuk menerima notifikasi F9). | `Perlu Revisi Brief` |
| 2 | **Kesesuaian *Lead Time* SLA** | Selisih hari kerja antara tanggal submit dan `Tanggal Deadline` memenuhi `H-5`, `H-7`, atau `H-10`, atau sudah melampirkan izin Koordinator PR di brief. | `Perlu Revisi Brief` (minta penyesuaian deadline atau konfirmasi Koordinator PR) |
| 3 | **Spesifikasi Format & Ukuran Eksplisit** | Pilihan `Format Media` selaras dengan `Ukuran & Rasio Spesifik` (termasuk jumlah slide jika carousel, serta kebutuhan cetak vs digital). | `Perlu Revisi Brief` |
| 4 | **Copywriting Final Bebas Placeholder** | Seluruh teks utama sudah final tanpa kata "menyusul", "TBD", "akan diinfokan", atau tanggal/tautan yang masih kosong. | `Perlu Revisi Brief` |
| 5 | **Kelengkapan Informasi Wajib Acara** | Khusus publikasi acara/pengumuman: memuat minimal Judul/Headline, Hari & Tanggal + Jam (dengan zona waktu WIB/WITA/WIT), Lokasi/Platform, dan Call-to-Action (tautan daftar / narahubung). | `Perlu Revisi Brief` |
| 6 | **Ketersediaan & Izin Akses Aset Mentah** | Jika desain memerlukan foto pembicara, logo partner/sponsor, QR code, atau dokumen angka, tautan Google Drive sudah diisi, berisi file resolusi tinggi (PNG transparan/SVG/JPG tajam), dan izin berbagi disetel ke **"Anyone with the link — Viewer"**. | `Perlu Revisi Brief` |
| 7 | **Konsistensi Konten & Arahan Khusus** | Tidak ada kontradiksi antara judul, format media, dan isi teks (misal memilih format *Spanduk Landscape* tetapi mengisi dimensi *X-Banner vertikal* tanpa penjelasan). | `Perlu Revisi Brief` |

### Template Cepat `PR Notes` Saat Memicu `Perlu Revisi Brief`
Tim PR wajib menuliskan instruksi perbaikan yang konkret pada kolom `PR Notes` (bukan sekadar menulis "brief kurang lengkap"):
- **Link Drive terkunci:** `"Tautan Google Drive aset masih terkunci (Request Access). Mohon ubah izin berbagi ke 'Anyone with the link (Viewer)' lalu konfirmasi ke tim PR."`
- **Aset logo/foto belum tersedia:** `"Belum ada tautan folder Drive berisi file logo PNG transparan/SVG atau foto narasumber resolusi tinggi. Mohon lengkapi agar desain tidak pecah saat di-export."`
- **Copywriting belum final:** `"Teks pada kolom copywriting masih memuat bagian yang belum final ('menyusul'). Mohon kirimkan redaksi lengkap beserta tanggal, jam, lokasi, dan tautan pendaftaran."`
- **Deadline di bawah SLA:** `"Tanggal deadline yang diminta kurang dari batas SLA H-5 hari kerja. Mohon sesuaikan tanggal deadline atau lampirkan persetujuan eskalasi dari Koordinator PR."`

---

## 3. Daftar Ukuran, Rasio, dan Spesifikasi Media Standar

Acuan teknis berikut berlaku untuk seluruh 6 enum `MEDIA_FORMATS` pada `web/src/lib/constants.ts`:

| Format Media (`MEDIA_FORMATS`) | Dimensi Standar | Rasio Aspek | Mode Warna & Resolusi | Safe Zone & Catatan Teknis | Format File Final di GDrive PR |
| :--- | :--- | :---: | :--- | :--- | :--- |
| **Poster Acara (A3 / 4:5)** | Cetak: `297 x 420 mm` (A3)<br>Digital IG: `1080 x 1350 px` | `1 : 1.414` (A3)<br>`4 : 5` (Digital) | Cetak: **CMYK, 300 DPI**, bleed 3 mm<br>Digital: **RGB, 72–150 DPI** | Margin teks minimal 15 mm (cetak) atau 80 px (digital) dari tepi | PDF Print-Ready (`CMYK`) + PNG (`RGB`) |
| **Feed Instagram (4:5 / 1:1)** | Utama: `1080 x 1350 px` (disarankan)<br>Alternatif: `1080 x 1080 px` | `4 : 5` atau `1 : 1` | **RGB, sRGB profile** | Untuk grid profil IG (preview tengah 3:4 / 1:1), tempatkan judul utama & logo di area tengah vertikal (`1080 x 1080 px` tengah). Maksimal 10 slide untuk carousel. | PNG (per slide bernomor `01_`, `02_`, dst.) |
| **Instagram Story (9:16)** | `1080 x 1920 px` | `9 : 16` | **RGB, sRGB profile** | **Safe Zone Wajib:** Kosongkan 250 px dari tepi atas (tertutup foto profil) dan 250–300 px dari tepi bawah (area *sticker link* & tombol balas). | PNG / JPG (atau MP4 jika disepakati animasi ringan) |
| **Spanduk / Banner (Landscape)** | Spanduk umum: `300 x 100 cm` atau `400 x 100 cm`<br>Backdrop: `400 x 250 cm` | `3 : 1` / `4 : 1` / `16 : 10` | **CMYK, 100–150 DPI** pada skala 1:1 (atau 300 DPI skala 1:10) | Sediakan ruang mata ayam (*eyelets*) minimal 10 cm dari tiap tepi; hindari teks kecil di bawah 4 cm tinggi huruf cetak. *Catatan: X-Banner vertikal `60 x 160 cm` wajib disebut eksplisit di kolom ukuran.* | PDF Print-Ready (`CMYK`, font sudah *outlined*) + JPG preview |
| **Pengumuman Resmi (PDF / 4:5)** | Dokumen: A4 (`210 x 297 mm`)<br>Sebaran Chat/IG: `1080 x 1350 px` atau `1080 x 1080 px` | A4 / `4 : 5` / `1 : 1` | **RGB** (distribusi digital) / **CMYK** (jika dicetak) | Wajib menyertakan kop/logo resmi organisasi, nomor surat (jika surat resmi), tanggal terbit, dan kontras teks tinggi (minimal WCAG AA 4.5:1). | PDF (teks bisa diseleksi / *searchable*) + PNG |
| **Paket Publikasi Lengkap** | Gabungan: Poster A3/A4 + IG Feed `1080 x 1350 px` + IG Story `1080 x 1920 px` (+ opsional Banner/Twibbon) | Multi-format | Sesuai masing-masing turunan (CMYK cetak, RGB digital) | Wajib menggunakan satu *key visual* induk terlebih dahulu sebelum diadaptasi ke seluruh rasio turunan. Cantumkan urutan prioritas tayang di kolom catatan ukuran. | Folder terstruktur per sub-format (`01_Poster`, `02_IG_Feed`, `03_IG_Story`) |

---

## 4. Contoh Perbandingan Brief (Benar vs. Memicu `Perlu Revisi Brief`)

### 4.1 Contoh 1 — Brief Benar (Lolos Triage -> `Diterima (ACC)`)

| Field (`Responses_Master`) | Isian Pemohon |
| :--- | :--- |
| **Tanggal Submit** | `2026-12-16 10:45 WIB` |
| **Divisi Pengaju** | `Event & Activation` |
| **Nama Pemohon** | `Nadia Pramesti` |
| **Kontak Pemohon (WA/Chat)** | `0812-8841-2201` |
| **Email Pemohon** | `nadia.pramesti@org.local` |
| **Judul Materi / Acara** | `Poster Seminar Nasional AI & Product Engineering` |
| **Format Media** | `Poster Acara (A3 / 4:5)` |
| **Ukuran & Rasio Spesifik** | `A3 cetak (297x420 mm, 300 DPI CMYK) + adaptasi IG Feed 4:5 (1080x1350 px RGB)` |
| **Teks Wajib (Copywriting)** | `Headline: Seminar Nasional — Building Reliable AI Products \| Subheadline: Dari Prototipe ke Sistem Produksi \| Hari/Tgl: Minggu, 10 Jan 2027, 09.00–12.30 WIB \| Lokasi: Auditorium Lt. 4 & Zoom \| Pembicara: Dr. Rendra Kusuma (Head of AI) & Maya Hartono (Principal PM) \| Benefit: Gratis e-sertifikat & materi \| CTA: Daftar di s.id/semnas-ai27 sebelum 8 Jan 2027 \| CP: Nadia (0812-8841-2201)` |
| **Link Aset Mentah (GDrive)** | `https://drive.google.com/drive/folders/1AssetSeminarAI2027` *(isi: foto 2 pembicara resolusi 2400px PNG, logo organisasi SVG, logo 2 media partner PNG transparan; akses: Anyone with link — Viewer)* |
| **Tanggal Deadline** | `2026-12-26` *(7 hari kerja sejak 16 Des 2026 -> memenuhi SLA H-5 hari kerja)* |

**Hasil Audit Checklist Tim PR:**
1. Identitas & kontak valid: **LOLOS**
2. Lead time SLA (`H-5` untuk Poster Acara): **LOLOS** (7 hari kerja tersedia)
3. Format & ukuran eksplisit: **LOLOS** (mencantumkan versi cetak A3 300 DPI dan digital 4:5)
4. Copywriting final bebas placeholder: **LOLOS**
5. Unsur wajib acara (judul, waktu, lokasi, pembicara, CTA, CP): **LOLOS**
6. Aset Drive terbuka dan beresolusi tinggi: **LOLOS**
7. Konsistensi konten: **LOLOS**

**Tindakan Tim PR:**
- Ubah `Status` -> **`Diterima (ACC)`** (otomatis mengisi `Timestamp ACC` dan mengirim email konfirmasi F9).
- Tugaskan `PIC Designer` -> `Keisha Aurelia`.
- Isi `PR Notes` -> `"Brief lengkap, copywriting final, dan foto pembicara resolusi tinggi telah terverifikasi (akses Drive terbuka). Masuk antrean produksi minggu ini untuk target selesai maksimal 24 Des 2026."`

---

### 4.2 Contoh 2 — Brief Bermasalah (Memicu `Perlu Revisi Brief`)

| Field (`Responses_Master`) | Isian Pemohon |
| :--- | :--- |
| **Tanggal Submit** | `2026-12-17 15:00 WIB` |
| **Divisi Pengaju** | `Marketing & Sponsorship` |
| **Nama Pemohon** | `Rendy Saputra` |
| **Kontak Pemohon (WA/Chat)** | `0817-6542-8812` |
| **Email Pemohon** | `rendy.mkt@org.local` |
| **Judul Materi / Acara** | `Banner Booth Pameran Sponsor Mitra Kampus` |
| **Format Media** | `Spanduk / Banner (Landscape)` |
| **Ukuran & Rasio Spesifik** | `X-Banner 60x160 cm` *(kontradiksi: memilih kategori Landscape, tetapi ukuran X-Banner adalah vertikal/portrait)* |
| **Teks Wajib (Copywriting)** | `Kunjungi Booth Partner Kami & Dapatkan Voucher Belajar \| Detail benefit dan kode promo menyusul besok` |
| **Link Aset Mentah (GDrive)** | `https://drive.google.com/drive/folders/1LockedSponsorAssets` *(saat dibuka muncul layar "You need access" / terkunci)* |
| **Tanggal Deadline** | `2026-12-23` *(hanya 4 hari kerja sejak 17 Des 2026 -> di bawah SLA H-7 hari kerja untuk Banner Cetak)* |

**Hasil Audit Checklist Tim PR:**
1. Identitas & kontak valid: **LOLOS**
2. Lead time SLA (`H-7` untuk Banner Cetak): **GAGAL** (hanya 4 hari kerja tanpa catatan izin eskalasi Koordinator PR)
3. Format & ukuran eksplisit: **GAGAL** (konflik orientasi: pilihan format `Landscape`, catatan ukuran `X-Banner 60x160 cm` vertikal)
4. Copywriting final bebas placeholder: **GAGAL** (terdapat frasa `"Detail benefit dan kode promo menyusul besok"`)
5. Unsur wajib acara/materi: **GAGAL** (tidak tercantum nama mitra sponsor dan CTA jelas)
6. Aset Drive terbuka & lengkap: **GAGAL** (tautan terkunci *Request Access* sehingga logo sponsor tidak bisa diunduh)
7. Konsistensi konten: **GAGAL**

**Tindakan Tim PR:**
- Ubah `Status` -> **`Perlu Revisi Brief`** (`Timestamp ACC` dibiarkan kosong; jam SLA dijeda).
- Biarkan `PIC Designer` kosong sampai brief siap diproduksi.
- Isi `PR Notes` ->
  `"Brief dikembalikan untuk revisi sebelum masuk antrean ACC. Mohon lengkapi 4 hal berikut: (1) Buka izin Google Drive aset ke 'Anyone with the link — Viewer' dan pastikan logo sponsor berformat PNG transparan/SVG; (2) Finalisasi teks benefit, nama mitra, dan kode promo tanpa keterangan 'menyusul'; (3) Konfirmasi orientasi akhir apakah X-Banner vertikal 60x160 cm atau Spanduk horizontal; (4) Karena deadline 23 Des berada di bawah SLA cetak H-7 hari kerja, mohon ajukan konfirmasi eskalasi ke Koordinator PR atau geser deadline ke minimal 28 Des."`
- **Langkah Pemohon:** Memperbaiki keempat poin tersebut, membuka akses folder Google Drive, dan mengonfirmasi pembaruan brief ke tim PR agar tiket ditinjau ulang menjadi `Diterima (ACC)`.
