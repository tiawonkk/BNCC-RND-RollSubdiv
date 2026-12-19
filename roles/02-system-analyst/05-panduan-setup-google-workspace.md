# Panduan Setup Google Workspace Resmi PR (5 Menit)

- **Proyek:** ReqPR - WEB (Cluster 1 — PR: Request Publikasi yang Tercecer)
- **Peran:** System Analyst (Christian Immanuel Valerio & Dewi Salsabila Ramadhani)
- **Script Acuan:** `roles/02-system-analyst/04-setup-google-workspace.gs`

Panduan ini memandu tim PR beralih dari mode simulasi lokal (`REQPR_DATA_MODE=dummy`) ke Google Workspace resmi (Google Form, Google Sheets `ReqPR_Master`, Google Drive Arsip, dan notifikasi email otomatis F9) dalam waktu sekitar 5 menit.

---

## Prasyarat Sebelum Memulai

1. Login ke browser menggunakan **akun Google resmi tim PR** (bukan akun pribadi pengurus agar aset tidak ikut hilang saat pergantian periode).
2. Siapkan akses ke file `roles/02-system-analyst/04-setup-google-workspace.gs` untuk disalin.
3. Siapkan daftar alamat email anggota tim PR yang akan diberi akses **Editor** pada spreadsheet `ReqPR_Master`.

---

## Menit 1 — Buat Proyek Google Apps Script & Tempel Kode

1. Buka [https://script.google.com](https://script.google.com) dengan akun resmi PR.
2. Klik tombol **New Project** di kiri atas.
3. Klik judul `Untitled project` di atas editor, ubah menjadi **`ReqPR - Setup & Otomasi Workspace`**, lalu klik **Rename**.
4. Hapus seluruh kode bawaan (`function myFunction() {}`) di file `Code.gs`.
5. Buka `04-setup-google-workspace.gs`, salin seluruh isinya (`Ctrl+A` lalu `Ctrl+C`), dan tempelkan ke `Code.gs` (`Ctrl+V`).
6. Simpan proyek dengan menekan **`Ctrl+S`**.

---

## Menit 2 — Jalankan `setupReqPRWorkspace` & Otorisasi

1. Pada dropdown fungsi di toolbar atas (di sebelah kanan tombol *Debug*), pastikan yang terpilih adalah **`setupReqPRWorkspace`**.
2. Klik tombol **Run**.
3. Muncul jendela **Authorization required** -> klik **Review permissions** -> pilih akun Google resmi PR.
4. Jika muncul layar peringatan *"Google hasn't verified this app"* (normal untuk script internal sendiri):
   - Klik tautan kecil **Advanced** di kiri bawah.
   - Klik **Go to ReqPR - Setup & Otomasi Workspace (unsafe)**.
   - Klik **Allow** untuk memberi izin pembuatan Form, Spreadsheet, Drive, dan pengiriman email `MailApp`.
5. Tunggu 10–20 detik hingga panel **Execution log** di bagian bawah menampilkan blok **`SETUP WORKSPACE ReqPR - WEB BERHASIL`**.

---

## Menit 3 — Verifikasi Aset & Trigger Otomatis

1. **Salin seluruh teks di Execution Log** ke catatan aman internal PR. Di dalamnya sudah tersedia:
   - `GOOGLE_SHEETS_SPREADSHEET_ID=...`
   - `NEXT_PUBLIC_GFORM_URL=...`
   - Tautan Google Sheets `ReqPR_Master`, Google Form, dan Folder Drive `ReqPR - Arsip Hasil Desain`.
2. Buka tautan **Spreadsheet URL (`ReqPR_Master`)** dan pastikan ketiga sheet terbentuk utuh:
   - `Responses_Master`: 20 kolom header (`A1:T1`) berwarna biru tua dengan baris 1 terkunci (*frozen*) dan gembok `Protected Ranges`.
   - `Rekap_KPI_Bulanan`: ringkasan 3 KPI utama, distribusi status, divisi, PIC, serta sel kuning `C4` untuk input audit *shadow request*.
   - `Email_Log`: 11 kolom header (`A1:K1`) untuk audit email notifikasi F9.
3. Kembali ke tab Google Apps Script, klik ikon jam (**Triggers**) di sidebar kiri, dan pastikan sudah terpasang **2 trigger aktif**:
   - `onFormSubmit` (Event source: *From spreadsheet*, Event type: *On form submit*)
   - `onStatusChangeNotify` (Event source: *From spreadsheet*, Event type: *On edit*)

---

## Menit 4 — Uji Coba End-to-End (Submit -> ACC -> Selesai)

1. Buka tautan **`NEXT_PUBLIC_GFORM_URL`** (tampilan pemohon) dan kirim 1 request uji coba menggunakan alamat email Anda sendiri di kolom `Email Pemohon`.
2. Cek sheet `Responses_Master` baris ke-2 (tunggu 2–5 detik):
   - Kolom `L` (`Ticket ID`) otomatis terisi **`REQ-YYYYMM-001`**.
   - Kolom `M` (`Status`) otomatis terisi **`Menunggu ACC`**.
   - Kolom `T` (`Source Channel`) otomatis terisi **`GForm Terintegrasi`**.
3. Ubah dropdown Kolom `M` (`Status`) baris ke-2 menjadi **`Diterima (ACC)`**:
   - Verifikasi Kolom `P` (`Timestamp ACC`) terisi otomatis.
   - Cek inbox email uji coba: email dengan subjek `[ReqPR - WEB] Request Diterima (ACC): REQ-YYYYMM-001` telah masuk.
   - Cek sheet `Email_Log`: 1 baris baru (`MAIL-YYYYMM-001`) tercatat otomatis.
4. Uji validasi KPI #3: coba langsung ubah Status menjadi **`Selesai`** saat Kolom `S` (`Link Hasil GDrive`) masih kosong -> dialog peringatan harus muncul dan status otomatis dikembalikan.
5. Tempelkan tautan folder `ReqPR - Arsip Hasil Desain` ke Kolom `S`, lalu ubah Status menjadi **`Selesai`**:
   - Verifikasi Kolom `Q` (`Timestamp Selesai`) terisi, email selesai beserta tautan Drive terkirim, dan `Rekap_KPI_Bulanan` menunjukkan `KPI 3 = 100.00%`.
6. Setelah uji coba berhasil, hapus baris uji coba pada baris 2 `Responses_Master` dan baris 2 `Email_Log` (cukup hapus barisnya, jangan hapus baris 1 header).

---

## Menit 5 — Pengaturan Privasi & Serah Terima ke Tim Developer

### 5.1 Atur Izin Berbagi (Kepatuhan Privasi F7)
- **Google Sheets `ReqPR_Master`:**
  - Klik **Share** -> pastikan General Access tetap **Restricted** (JANGAN pernah disetel ke *Anyone with the link* karena kolom `D` dan `E` menyimpan nomor WhatsApp dan email pribadi pemohon).
  - Tambahkan email anggota tim PR sebagai **Editor**.
  - Tambahkan email **Google Service Account** (yang disiapkan tim Developer dari Google Cloud Console) sebagai **Editor**.
- **Folder Drive `ReqPR - Arsip Hasil Desain`:**
  - Boleh disetel ke **Anyone with the link — Viewer** (atau hanya dibagikan per subfolder tiket) karena hanya berisi file final desain tanpa data pribadi.

### 5.2 Serah Terima Konfigurasi `.env` ke Tim Developer
Kirimkan 4 nilai berikut kepada Tim Developer untuk mengganti mode `dummy` pada aplikasi web (`web/.env.local` atau Environment Variables di Vercel):

```dotenv
REQPR_DATA_MODE=google_sheets
NEXT_PUBLIC_GFORM_URL=<tempel dari Execution Log>
GOOGLE_SHEETS_SPREADSHEET_ID=<tempel dari Execution Log>
GOOGLE_SHEETS_TAB_NAME=Responses_Master
```
*(Tim Developer melengkapi `GOOGLE_SERVICE_ACCOUNT_EMAIL` dan `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` serta mengubah `REQPR_PR_PASSWORD` & `REQPR_SESSION_SECRET` dari nilai default dummy).*

---

## Panduan Troubleshooting Cepat

| Gejala | Penyebab Umum | Solusi Cepat |
| :--- | :--- | :--- |
| Status diubah ke `Diterima (ACC)` tetapi email tidak terkirim | Trigger terhapus atau hanya berjalan sebagai simple trigger tanpa otorisasi `MailApp` | Buka Apps Script -> pilih fungsi `reinstallTriggers` -> klik **Run** |
| Muncul error `Service invoked too many times for one day: email` | Batas kuota harian Google Apps Script tercapai (100 email/hari untuk Gmail pribadi; 1.500 email/hari untuk Google Workspace organisasi) | Jalankan fungsi `checkMailQuota` di Apps Script; gunakan akun domain Google Workspace resmi organisasi |
| Status `Selesai` selalu kembali otomatis ke `Diproses` | Kolom `S` (`Link Hasil GDrive`) kosong atau bukan tautan `https://drive.google.com/...` | Unggah desain final ke folder `ReqPR - Arsip Hasil Desain`, salin tautan Drive ke Kolom `S`, lalu ubah Status ke `Selesai` |
| Tim PR melihat pesan peringatan saat mengedit Kolom `A:K` | Proteksi `Warning Only` aktif untuk menjaga data brief asli pemohon | Abaikan jika memang koreksi sah (klik OK); untuk kerja harian cukup edit kolom `M`, `N`, `O`, dan `S` |
| Edit dari Dashboard Web (`ReqPR - WEB`) tidak memicu `onStatusChangeNotify` | Sifat bawaan Google Sheets API: pembaruan via API tidak menjalankan trigger `onEdit` | Perilaku normal; backend API `ReqPR - WEB` menulis langsung `Timestamp ACC`, `Timestamp Selesai`, `Updated At`, dan notifikasi email |
