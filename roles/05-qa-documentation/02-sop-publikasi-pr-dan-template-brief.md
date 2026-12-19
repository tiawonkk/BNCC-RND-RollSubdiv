# SOP Resmi Pengajuan Publikasi 1-Pintu Divisi PR & Template Brief

- **Nomor Dokumen:** SOP-PR-01/2026
- **Unit Pemilik:** Divisi Public Relations (Cluster 1: ReqPR - WEB)
- **Penyusun:** Tim QA & Documentation (Marissa Davina Cahyono & Daniel Christofer)
- **Berlaku Untuk:** Seluruh divisi internal organisasi (Event & Activation, RnD, LnT, HRD, External Relations, Marketing & Sponsorship, Finance & Operations, Teknologi & Infrastruktur) dan Tim PR.
- **Efektif:** Desember 2026

---

## 1. Tujuan & Kebijakan Umum 1-Pintu

SOP ini menetapkan portal **ReqPR - WEB** sebagai satu-satunya kanal resmi pengajuan kebutuhan desain dan publikasi ke Divisi Public Relations.

1. Permintaan yang dikirim lewat pesan pribadi (DM WhatsApp/LINE/Discord), percakapan grup divisi, atau permintaan lisan **tidak masuk ke antrean produksi** sebelum didaftarkan melalui `/request` (atau Google Form terintegrasi yang terhubung ke master data).
2. Pemohon tidak memerlukan akun maupun login untuk mengajukan permintaan atau melacak status tiket di `/status`.
3. Setiap permintaan yang lolos formulir otomatis mendapatkan nomor tiket unik berformat `REQ-YYYYMM-NNN` (contoh: `REQ-202612-015`). Nomor tiket menjadi acuan tunggal saat koordinasi revisi atau serah terima aset.
4. Nomor WhatsApp dan alamat email pemohon hanya dapat dilihat oleh Tim PR di dashboard internal `/pr` untuk keperluan konfirmasi; keduanya disembunyikan sepenuhnya pada tampilan antrean publik `/status`.

---

## 2. Alur Pengajuan & Eksekusi (5 Langkah Baku)

```text
[1] Siapkan Brief & Aset  -->  [2] Submit di /request  -->  [3] Triage PR (<= 12 jam)
                                                                  |
                                        +-------------------------+-------------------------+
                                        | (Brief kurang)                                    | (Brief lengkap)
                                        v                                                   v
                              [Perlu Revisi Brief]                              [4] Diterima (ACC) -> Diproses
                                (lengkapi lalu                                              |
                                 triage ulang)                                              v
                                                                                [5] Selesai + Link Google Drive
```

### Langkah 1: Persiapan Brief & Aset Mentah (Pemohon)
Pemohon menyusun teks publikasi (copywriting) final dan mengumpulkan seluruh aset pendukung (logo mitra berformat PNG transparan/SVG, foto pembicara resolusi tinggi, referensi gaya) ke dalam satu folder Google Drive. Sebelum tautan ditempel di formulir, pemohon wajib mengubah pengaturan berbagi folder ke **Anyone with the link (Viewer)** agar desainer PR tidak terhambat permintaan akses.

### Langkah 2: Pengajuan Melalui Portal ReqPR - WEB (Pemohon)
Pemohon membuka halaman `/request`, mengisi seluruh kolom wajib (divisi asal, nama pemohon, nomor WA aktif, email aktif, judul publikasi, format media, catatan dimensi, copywriting final, tautan folder aset `https://`, dan tanggal deadline), lalu menekan tombol kirim. Sistem menerbitkan ID tiket `REQ-YYYYMM-NNN` dengan status awal **`Menunggu ACC`**.

### Langkah 3: Triage Kelengkapan Brief (Koordinator PR)
Koordinator PR memeriksa antrean baru di `/pr` maksimal **12 jam kerja** sejak tiket masuk:
- Jika brief lengkap, jelas, dan memenuhi batas waktu SLA: status diubah ke **`Diterima (ACC)`**, PIC desainer ditetapkan, dan notifikasi email otomatis terkirim ke pemohon.
- Jika brief belum memenuhi syarat (copywriting belum final, link Drive terkunci, atau aset utama belum ada): status diubah ke **`Perlu Revisi Brief`** disertai catatan alasan spesifik minimal 10 karakter pada kolom Catatan PR.

### Langkah 4: Produksi Desain & Pemantauan Antrean (PIC Desainer PR & Pemohon)
Saat pengerjaan di Figma/Canva dimulai, PIC desainer mengubah status tiket menjadi **`Diproses`**. Pemohon memantau kemajuan tiket secara mandiri lewat halaman `/status` menggunakan nomor tiket atau filter divisi tanpa perlu menanyakan status berulang kali lewat chat pribadi.

### Langkah 5: Serah Terima & Pengarsipan Final (PIC Desainer PR)
Setelah desain final lolos pemeriksaan koordinator PR, PIC mengunggah seluruh berkas akhir ke folder arsip resmi Google Drive PR, menempelkan tautan Google Drive yang valid (`https://drive.google.com/...` atau `https://docs.google.com/...`) ke tiket di `/pr`, lalu mengubah status menjadi **`Selesai`**. Sistem otomatis mencatat waktu selesai (`completedAt`) dan mengirim notifikasi email berisi tautan unduhan ke pemohon.

---

## 3. Aturan SLA Pengajuan (H-5 / H-7 / H-10)

Hari kerja dihitung Senin sampai Jumat, tidak termasuk hari libur nasional. Tanggal pengajuan (H-0) tidak dihitung jika tiket masuk melewati pukul 17.00 WIB; tiket setelah pukul 17.00 WIB mulai dihitung pada hari kerja berikutnya.

| Kategori Format Media | Format di Portal ReqPR - WEB | Batas Minimal Pengajuan (Lead Time) | Target Respon Triage (Submit -> ACC) |
| :--- | :--- | :--- | :--- |
| Poster / Feed / Story Tunggal | `Poster Acara (A3 / 4:5)`, `Feed Instagram (4:5 / 1:1)`, `Instagram Story (9:16)`, `Pengumuman Resmi (PDF / 4:5)` | **Minimal H-5 hari kerja** sebelum tanggal tayang/cetak | Maksimal **12 jam kerja** |
| Spanduk / Banner Cetak | `Spanduk / Banner (Landscape)` | **Minimal H-7 hari kerja** sebelum tanggal naik cetak | Maksimal **12 jam kerja** |
| Paket Publikasi Lengkap (Multi-Format) | `Paket Publikasi Lengkap` (kombinasi poster, feed, story, atau banner) | **Minimal H-10 hari kerja** sebelum tanggal publikasi pertama | Maksimal **12 jam kerja** |

**Ketentuan Permintaan Mendadak (Kurang dari SLA):**
1. Permintaan dengan tenggat kurang dari H-5 hari kerja tetap wajib didaftarkan lewat `/request` agar tercatat di antrean.
2. Tim PR hanya memproses permintaan mendadak bila kapasitas desainer mencukupi atau untuk kebutuhan darurat organisasi (misalnya pengumuman gangguan teknis mendadak atau perubahan jadwal resmi mendesak) atas persetujuan Koordinator PR.
3. Permintaan mendadak yang tidak disetujui Koordinator PR akan dijadwalkan ulang sesuai slot produksi terdekat yang tersedia, dan tanggal tenggat barunya dicatat pada kolom Catatan PR.

---

## 4. Aturan Revisi Brief & Revisi Desain

### 4.1 Status `Perlu Revisi Brief` (Sebelum ACC)
1. Tim PR tidak diperbolehkan mengubah status ke `Perlu Revisi Brief` tanpa menuliskan alasan yang dapat langsung ditindaklanjuti (sistem menolak catatan kosong atau kurang dari 10 karakter). Contoh alasan yang sah: *"Tautan Drive aset masih terkunci (Request Access) dan teks tanggal acara pada copywriting belum dicantumkan."*
2. Jam hitung SLA produksi **berhenti (pause)** selama tiket berada di status `Perlu Revisi Brief` dan baru mulai berjalan ketika brief diperbaiki dan berstatus `Diterima (ACC)`.
3. Jika perbaikan brief melewati 2 x 24 jam sejak catatan PR diberikan, tanggal deadline asli otomatis mundur proporsional dengan keterlambatan kelengkapan brief.

### 4.2 Revisi Desain (Setelah Draft Selesai)
1. Setiap tiket mencakup maksimal **2 putaran revisi minor** (perbaikan tipografi, koreksi ejaan teks, penyesuaian warna kecil, atau penggantian ukuran logo).
2. Perubahan konsep visual total, perubahan format ukuran baru yang belum tertulis di brief awal, atau perombakan seluruh copywriting setelah draft jadi diperlakukan sebagai permintaan baru dengan jadwal antrean baru.
3. Seluruh permintaan revisi dikumpulkan dalam satu daftar poin ringkas (tidak dikirim terpotong-potong dalam banyak pesan singkat) agar desainer dapat mengeksekusi dalam satu sesi.

---

## 5. Kebijakan Arsip Google Drive PR

### 5.1 Struktur Folder Standar
Seluruh hasil desain wajib disimpan pada Google Drive resmi Divisi PR dengan hierarki berikut:

```text
PR_Design_Archive/
├── 2026-2027_Ganjil/
│   ├── 2026-12/
│   │   ├── REQ-202612-001_Event_Poster-Workshop-UIUX/
│   │   │   ├── FINAL/
│   │   │   │   ├── REQ-202612-001_Poster-A3_300DPI.pdf
│   │   │   │   └── REQ-202612-001_Feed-4x5_1080x1350.png
│   │   │   └── SOURCE/
│   │   │       └── REQ-202612-001_Link-Figma-atau-File-Master.txt
│   │   └── REQ-202612-002_RnD_Carousel-Oprec-RnD/
└── BACKUP_MASTER_XLSX/
    └── 2026-12/
```

### 5.2 Aturan Penamaan & Hak Akses
1. **Nama folder tiket:** `<TicketID>_<SingkatanDivisi>_<JudulSingkat>` tanpa spasi berlebih atau karakter ilegal (`/ \ : * ? " < > |`).
2. **Validasi tautan pada sistem:** Status `Selesai` hanya dapat disimpan bila kolom `gdriveResultUrl` memakai protokol `https://` pada domain resmi `drive.google.com` atau `docs.google.com`. Tautan situs lain, tautan pemendek URL (seperti `bit.ly`), atau pengiriman file mentah lewat chat WA tidak diakui sebagai penyelesaian tiket.
3. **Hak akses folder `FINAL`:** Disetel ke **Anyone with the link (Viewer)** agar pemohon dapat langsung mengunduh dari halaman `/status` maupun tautan email notifikasi. Hak **Editor** hanya diberikan kepada anggota aktif Tim PR dan akun organisasi.
4. **Format berkas wajib di folder `FINAL`:**
   - Media digital (Feed/Story/Pengumuman): `PNG` (kualitas tinggi, 1080px sisi lebar) atau `PDF` standar web.
   - Media cetak (Poster A3/Spanduk/X-Banner): `PDF` siap cetak minimal `300 DPI` (poster) atau `150 DPI` (spanduk ukuran meter) dalam profil warna `CMYK`.

---

## 6. Template Brief Publikasi (Siap Salin / Copy-Paste)

Bagikan blok di bawah ini ke grup seluruh divisi agar pemohon dapat menyiapkan bahan terlebih dahulu sebelum menyalin isinya ke formulir `/request` di **ReqPR - WEB**.

```text
=== TEMPLATE BRIEF PUBLIKASI — REQPR - WEB ===

1. Divisi Pemohon        : [Pilih: Event & Activation / Research & Development (RnD) /
                            Learning & Training (LnT) / Human Resource (HRD) /
                            External Relations / Marketing & Sponsorship /
                            Finance & Operations / Teknologi & Infrastruktur]
2. Nama Pemohon (PIC)    : [Nama lengkap penanggung jawab dari divisi]
3. Nomor WhatsApp Aktif  : [Contoh: 0812-xxxx-xxxx — hanya terlihat oleh Tim PR]
4. Email Aktif           : [Untuk menerima notifikasi otomatis saat ACC & Selesai]

5. Judul Publikasi       : [Singkat & spesifik, mis. Poster Workshop UI/UX 2026]
6. Format Media          : [Pilih satu:
                            - Poster Acara (A3 / 4:5)
                            - Feed Instagram (4:5 / 1:1)
                            - Instagram Story (9:16)
                            - Spanduk / Banner (Landscape)
                            - Pengumuman Resmi (PDF / 4:5)
                            - Paket Publikasi Lengkap]
7. Catatan Dimensi/Output: [Contoh: A3 cetak 300 DPI + IG Feed 1080x1350px (4:5),
                            atau 5 slide carousel 4:5]

8. Copywriting Final     :
   - Headline / Judul Utama : [Teks utama yang wajib menonjol]
   - Sub-headline / Info    : [Tanggal, jam, lokasi, pembicara, kuota, biaya]
   - Call to Action (CTA)   : [Tautan daftar, kontak narahubung, QR code jika ada]
   - Catatan Wajib / Logo   : [Urutan logo sponsor/partner, dresscode, safe zone]

9. Tautan Google Drive Aset Mentah (Opsional, wajib HTTPS):
   [https://drive.google.com/drive/folders/...]
   *Pastikan akses folder sudah dibuka: Anyone with the link (Viewer).

10. Target Deadline Desain Selesai: [YYYY-MM-DD]
    *Acuan SLA: Poster/Feed/Story min. H-5 | Spanduk min. H-7 | Paket Lengkap min. H-10 hari kerja.

----------------------------------------------
Kirim brief yang sudah lengkap melalui portal:
[URL ReqPR - WEB]/request
Cek status antrean kapan saja (tanpa login):
[URL ReqPR - WEB]/status
==============================================
```
