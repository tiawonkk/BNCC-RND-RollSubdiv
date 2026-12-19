# Template Balasan WhatsApp PR & SOP Jadwal Backup/Arsip

- **Proyek:** ReqPR - WEB (Cluster 1: PR: Request Publikasi yang Tercecer)
- **Penyusun:** Tim QA & Documentation (Marissa Davina Cahyono & Daniel Christofer)
- **Tujuan Mitigasi:** Risiko `R-01` (resistensi adopsi: request tetap masuk lewat chat WhatsApp), `R-02` (kerusakan struktur kolom `XLSX Master` / Google Sheets akibat penyuntingan manual), dan `R-04` (batas kuota API & latensi baca/tulis melalui arsip semesteran agar sheet aktif tetap di bawah 1.000 baris serta kesiapan fallback) pada Bagian 12 PRD (`roles/01-project-leader/03-risk-register-dan-mitigasi.md`).

---

## 1. Template Balasan Singkat WhatsApp untuk Staf PR (Mitigasi Risiko #1)

Seluruh staf dan desainer PR menyimpan tiga balasan siap pakai di bawah ini (misalnya pada fitur *Quick Replies* / *Pinned Notes* ponsel). Prinsip utamanya sederhana: jangan pernah menyanggupi pengerjaan lewat chat sebelum nomor tiket `REQ-YYYYMM-NNN` terbit dari portal.

### Variasi A: Balasan untuk DM Pribadi ke Staf / Desainer PR
Gunakan saat anggota divisi lain mengirim brief atau foto referensi langsung ke chat pribadi.

```text
Halo [Nama Pemohon], terima kasih sudah mengabari. Supaya request-nya tidak ketimbun chat dan langsung kebagian PIC desainer, tolong daftarkan lewat portal satu pintu ReqPR dulu ya (tidak perlu login):

Form pengajuan: [URL ReqPR - WEB]/request
Cek antrean: [URL ReqPR - WEB]/status

Pastikan copywriting sudah final dan folder Google Drive aset disetel "Anyone with the link (Viewer)". Setelah submit, tim PR cek brief-nya maksimal 12 jam kerja. Kalau sudah dapat nomor tiket REQ-..., boleh kabari nomornya di sini kalau ada catatan tambahan. Terima kasih.
```

### Variasi B: Balasan di Grup Lintas Divisi
Gunakan saat permintaan desain dikirim di grup koordinasi pengurus atau grup acara agar seluruh anggota lain sekaligus mengingat aturan satu pintu.

```text
Halo teman-teman [Nama Divisi / nama pemohon], untuk kebutuhan desain [nama acara/materi], yuk langsung masukkan ke portal ReqPR biar tercatat rapi di antrean produksi dan tidak ada yang terlewat:

Ajukan desain (tanpa login): [URL ReqPR - WEB]/request
Pantau status & unduh hasil: [URL ReqPR - WEB]/status

Sebagai pengingat SLA: poster/feed/story minimal H-5 hari kerja, spanduk/banner minimal H-7 hari kerja, dan paket publikasi lengkap minimal H-10 hari kerja. Setelah tiket masuk, tim PR akan ACC atau kasih catatan revisi brief maksimal dalam 12 jam kerja.
```

### Variasi C: Balasan untuk Request Mendadak (< H-5 Hari Kerja)
Gunakan saat pemohon meminta desain dengan tenggat di bawah batas minimum SLA H-5 tanpa menolak secara kasar, namun tetap menjaga disiplin antrean.

```text
Halo [Nama Pemohon], saya lihat target tayangnya kurang dari H-5 hari kerja (batas standar SLA poster/feed adalah H-5). Supaya Koordinator PR bisa langsung cek slot desainer yang tersedia hari ini, tetap isi form ReqPR terlebih dahulu ya:

Form pengajuan: [URL ReqPR - WEB]/request

Tulis alasan urgensinya di bagian catatan atau sampaikan nomor tiket REQ-... setelah submit agar saya bantu teruskan ke Koordinator PR untuk pengecekan kapasitas. Perlu diketahui, untuk request di bawah H-5 pengerjaan menyesuaikan kapasitas antrean berjalan dan prioritas acara darurat organisasi, sehingga tanggal selesai final akan dikonfirmasi lewat status tiket. Terima kasih pengertiannya.
```

### Aturan Penggunaan Template oleh Tim PR
1. Staf PR yang menerima request lewat chat dilarang menuliskan brief pemohon sendiri ke dashboard atas nama pemohon, kecuali untuk keadaan darurat organisasi atas izin Koordinator PR. Hal ini mencegah kesalahan copywriting dan menjaga akuntabilitas data pemohon.
2. Setelah mengarahkan pemohon memakai Variasi A, B, atau C, seluruh tindak lanjut status dilakukan di dashboard `/pr`, bukan kembali berdiskusi tanpa tiket di chat pribadi.

---

## 2. SOP Jadwal Backup Mingguan (Mitigasi Risiko #2)

Backup mingguan melindungi master data dari kesalahan penyuntingan manual, penghapusan baris tidak sengaja, atau gangguan penyimpanan lokal/cloud.

### 2.1 Jadwal & Penanggung Jawab
- **Waktu Eksekusi:** Setiap **Jumat pukul 16.30 WIB** (atau hari kerja terakhir minggu berjalan bila Jumat bertepatan hari libur).
- **Penanggung Jawab Utama:** Sekretaris / Admin Data Divisi PR.
- **Penanggung Jawab Cadangan:** Koordinator Divisi PR.

### 2.2 Prosedur Backup Mingguan (6 Langkah)
1. **Login ke Dashboard Internal:** Masuk ke `/pr/login` menggunakan kredensial resmi Tim PR.
2. **Unduh Master Workbook `.xlsx`:** Tekan tombol ekspor master `.xlsx` (`GET /api/export/xlsx`).
3. **Verifikasi Keutuhan File:** Buka file unduhan di Excel atau LibreOffice Calc untuk memastikan file tidak korup dan seluruh 3 sheet wajib tersedia serta terisi:
   - `Responses_Master` (seluruh baris tiket beserta `ticketId`, status, PIC, dan `gdriveResultUrl`).
   - `Rekap_KPI_Bulanan` (ringkasan statistik bulan berjalan).
   - `Email_Log` (catatan notifikasi email `Diterima (ACC)` dan `Selesai`).
4. **Beri Nama & Unggah ke Drive Backup:** Ubah nama file menjadi format baku `ReqPR_Master_YYYY-MM-DD.xlsx` (contoh: `ReqPR_Master_2026-12-19.xlsx`) lalu unggah ke folder Google Drive `PR_Design_Archive/BACKUP_MASTER_XLSX/YYYY-MM/`.
5. **Simpan Salinan Sesuai Mode Penyimpanan:**
   - **Mode `dummy` (lokal JSON):** Salin juga berkas `web/data/reqpr-master.json` dan `web/data/email-outbox.json` ke subfolder mingguan yang sama dengan akhiran tanggal (`reqpr-master_YYYY-MM-DD.json`, `email-outbox_YYYY-MM-DD.json`).
   - **Mode `google_sheets`:** Buka spreadsheet master di Google Sheets, pilih `File -> Version history -> Name current version`, lalu beri label `Weekly-Snapshot-YYYY-MM-DD`.
6. **Catat di Log Backup:** Isi baris baru pada tabel Log Backup Mingguan (Bagian 4) termasuk jumlah total tiket pada minggu tersebut.

### 2.3 Uji Pemulihan Bulanan (Restore Drill)
Setiap **Jumat pekan terakhir di tiap bulan**, Admin Data PR melakukan simulasi pemulihan selama 5 menit:
- Memeriksa bahwa file backup `.xlsx` terbaru dapat dibaca ulang tanpa karakter rusak (encoding UTF-8 aman untuk judul Bahasa Indonesia).
- Pada mode `dummy`, menyalin file backup JSON ke lingkungan uji lokal (bukan produksi) dan memverifikasi jumlah tiket tampil identik di `/pr`.
- Pada mode `google_sheets`, memeriksa bahwa titik *Named Version* bulan berjalan masih dapat dipratinjau di panel Version History.

### 2.4 Kebijakan Retensi Backup Mingguan
- Backup mingguan disimpan lengkap selama **6 bulan berjalan** (1 semester).
- Memasuki semester baru, backup mingguan di luar snapshot akhir bulan boleh diringkas, sementara **snapshot akhir bulan (12 file/tahun)** dan **snapshot akhir semester** disimpan permanen pada folder arsip organisasi.

---

## 3. SOP Arsip Semesteran & Pengendalian Ukuran Sheet Aktif (Mitigasi Risiko R-04)

Setiap pergantian semester akademik atau pergantian kepengurusan (Januari/Februari dan Juli/Agustus), Koordinator PR dan Admin Data melaksanakan penutupan arsip dalam jangka waktu maksimal 7 hari kerja setelah kegiatan semester berakhir. Tujuannya menjaga jumlah baris tab aktif `Responses_Master` tetap di bawah 1.000 baris agar latensi baca/tulis dan konsumsi kuota Google Sheets API tetap rendah, sekaligus mengamankan arsip periode lama.

### 3.1 Checklist Penutupan & Arsip Semesteran
1. **Penyelesaian Tiket Menggantung:** Audit seluruh tiket berstatus `Menunggu ACC`, `Perlu Revisi Brief`, `Diterima (ACC)`, dan `Diproses`. Tiket acara yang sudah lewat atau dibatalkan dicatat alasannya di `prNotes` dan ditutup sesuai keputusan Koordinator PR; tiket yang berlanjut ke semester berikutnya diberi penanda `[Carry-Over]` di catatan PR.
2. **Ekspor Final & Pemindahan Baris Selesai:** Unduh berkas final `ReqPR_Master_FINAL_<Tahun>_<Ganjil/Genap>.xlsx` dan simpan pada folder Google Drive `PR_Design_Archive/<Tahun>_<Ganjil/Genap>/00_LAPORAN_DAN_MASTER/`. Pada mode `google_sheets`, pindahkan baris tiket `Selesai` dari periode lama ke tab terpisah (`Archive_<Tahun>_<Ganjil/Genap>`) tanpa mengubah baris header `Responses_Master` agar tab aktif kembali ringkas.
3. **Pembekuan Folder Hasil Desain:** Ubah izin akses seluruh folder periode lama (`PR_Design_Archive/<Tahun>_<Ganjil/Genap>/`) menjadi **Viewer (Read-Only)** bagi staf umum dan hanya sisakan hak **Editor** pada akun resmi organisasi agar hasil desain tidak terhapus saat transisi pengurus.
4. **Audit & Rotasi Akses Keamanan:**
   - Cabut akses editor Google Drive dan Google Sheets dari anggota PR yang sudah demisioner.
   - Perbarui variabel lingkungan produksi untuk pengurus baru: ganti nilai `REQPR_PR_ACCESS_CODE`, `REQPR_PR_PASSWORD`, dan `REQPR_SESSION_SECRET` (sehingga seluruh cookie sesi periode lama otomatis tidak berlaku).
5. **Dokumentasi Serah Terima:** Lampirkan tautan folder arsip semester, laporan KPI 6 bulan, dan panduan operasional ke berita acara serah terima divisi PR.

---

## 4. Lembar Catatan Operasional Backup (Log Template)

Gunakan tabel ini di dokumen pelacakan internal PR setiap Jumat:

| Tanggal Backup | PIC Pelaksana | Mode Data | Total Tiket | Total Log Email | Nama File di Drive | Status Verifikasi 3 Sheet | Catatan / Anomali |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `2026-12-19` | Admin Data PR | `dummy` | 14 | 6 | `ReqPR_Master_2026-12-19.xlsx` | Valid (3/3 sheet terbaca) | Baseline awal rilis MVP |
| `YYYY-MM-DD` | `[Nama]` | `dummy / sheets` | `[N]` | `[N]` | `ReqPR_Master_YYYY-MM-DD.xlsx` | `[Valid / Gagal]` | `[Isi bila ada perbaikan]` |
