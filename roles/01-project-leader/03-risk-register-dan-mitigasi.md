# Risk Register dan Rencana Mitigasi (PRD Bagian 12)

- **Proyek:** ReqPR - WEB (Cluster 1: PR: Request Publikasi yang Tercecer)
- **Role & PIC Pengelola:** Project Leader (Albertus Kevin Tandiono)
- **Cakupan:** 4 Risiko Utama PRD Bagian 12 beserta mekanisme deteksi dini, mitigasi teknis/operasional, dan rencana kontinjensi.

---

## Skala Penilaian Risiko

- **Kemungkinan (Likelihood):** Rendah (< 25%), Sedang (25%–60%), Tinggi (> 60%).
- **Dampak (Impact):** Rendah (gangguan minor tanpa henti layanan), Sedang (triage melambat atau data perlu koreksi manual), Tinggi (kegagalan adopsi sistem, kehilangan/korupsi data master, atau layanan tidak dapat dipakai).

---

## Matriks Risk Register (PRD Bagian 12)

| ID | Risiko | Kemungkinan | Dampak | Indikator Deteksi Dini | Mitigasi Konkret | PIC |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **R-01** | **Resistensi adopsi oleh divisi lain (request tetap masuk lewat chat WhatsApp pribadi/grup)** | Tinggi | Tinggi | `webAdoptionRatePct` di `F10` di bawah 70% pada 2 minggu pertama; anggota PR menerima >= 3 permintaan desain via chat WA dalam seminggu tanpa `ticketId`. | 1. Terapkan kebijakan resmi organisasi **"No Ticket, No Design"** yang disosialisasikan bersama pimpinan sebelum Go-Live.<br>2. Sediakan balasan template WA standar bagi seluruh anggota PR berisi tautan langsung `/request` dan `/status`.<br>3. Bebaskan pemohon dari kewajiban login (`F11` Out-of-Scope) dan pastikan waktu isi form `F2` di bawah 3 menit.<br>4. Pertahankan dukungan jalur `GForm Terintegrasi` (`NEXT_PUBLIC_GFORM_URL`) selama masa transisi bila divisi tertentu belum terbiasa dengan halaman baru. | Albertus Kevin Tandiono (Project Leader) & Daniel Christofer (SOP/Dokumentasi) |
| **R-02** | **Kerusakan struktur kolom `XLSX Master` / Google Sheets akibat penyuntingan manual** | Sedang | Tinggi | API gagal memetakan baris (HTTP `500` atau nilai field bergeser/`undefined`), kolom header hilang/berubah nama, atau `ticketId` terduplikasi saat dibaca dari sheet. | 1. Gunakan Google Sheets native pada produksi dengan fitur **Protected Ranges** untuk mengunci baris header (baris 1) dan kolom terkelola sistem (`ticketId`, `submittedAt`, `acceptedAt`, `completedAt`, `updatedAt`); hanya Service Account dan koordinator PR yang memiliki izin edit struktur.<br>2. Petakan kolom secara dinamis berdasarkan nama header pada storage adapter `F3`, bukan indeks kolom keras, disertai validasi skema sebelum operasi tulis.<br>3. Kunci kunci primer ke `ticketId` (`REQ-YYYYMM-NNN`) agar pengurutan baris manual di spreadsheet tidak merusak relasi tiket.<br>4. Jadwalkan ekspor/backup berkala ke `.xlsx` (`F8`) minimal seminggu sekali dan sebelum pembersihan data bulanan. | Christian Immanuel Valerio (System Analyst) & Venedicta Pheeby S. (Developer Backend) |
| **R-03** | **Brief yang masuk tidak lengkap atau tautan Google Drive aset terkunci (*Request Access*)** | Tinggi | Sedang | Persentase tiket berstatus `Perlu Revisi Brief` melebihi 25% dari total tiket bulanan; waktu triage rata-rata melebihi 12 jam kerja akibat tanya-jawab ulang di luar sistem. | 1. Terapkan validasi wajib (client-side & server-side) pada form `F2` untuk seluruh field inti (`division`, `requesterName`, `requesterContact`, `requesterEmail`, `title`, `mediaFormat`, `dimensionsNote`, `copywriting`, `deadlineAt`) dengan contoh pengisian (*placeholder*) yang eksplisit.<br>2. Tampilkan kotak pengingat izin berbagi (*"Pastikan akses Google Drive: Anyone with the link - Viewer"*) tepat di bawah input `assetDriveUrl` dan validasi format URL Drive.<br>3. Kunci status `Perlu Revisi Brief` dengan kewajiban isi `prNotes` oleh PR sehingga pemohon bisa melihat kekurangan spesifik di halaman `F7` tanpa chat berulang.<br>4. Sediakan panduan SLA (`H-5`, `H-7`, `H-10`) di Beranda `F1` dan validasi peringatan tanggal bila pemohon memilih tenggat terlalu dekat. | Dewi Salsabila Ramadhani (System Analyst) & I Putu Agus Nanda Pratama (UI/UX) |
| **R-04** | **Batas kuota API Google Sheets & latensi baca/tulis `XLSX Master`** | Sedang | Sedang | Waktu respons API `GET /api/public/requests` atau `/api/requests` melebihi 2.000 ms pada P95; muncul error HTTP `429 Too Many Requests` atau timeout koneksi ke Google Sheets API pada log server. | 1. Pisahkan beban baca publik (`F7`) dari Google Sheets melalui cache in-memory server ber-TTL singkat (misalnya 30–60 detik) yang otomatis diinvalidasi setiap kali terjadi operasi `POST` atau `PATCH` dari PR.<br>2. Gunakan panggilan batch/range tunggal per request pada adapter Google Sheets dan hindari pembacaan per sel berulang.<br>3. Terapkan retry terbatas dengan exponential backoff untuk error sementara (`429`/`503`) dan tampilkan komponen `ErrorState` dengan tombol coba lagi di sisi UI tanpa menghilangkan input form pengguna.<br>4. Pertahankan mode fallback `REQPR_DATA_MODE=dummy` (`web/data/reqpr-master.json`) untuk pengujian lokal, demo, dan pemulihan darurat saat gangguan eksternal, serta arsipkan tiket selesai lintas semester ke tab arsip agar ukuran sheet aktif tetap di bawah 1.000 baris. | Venedicta Pheeby S. (Developer Backend) & Marissa Davina Cahyono (QA) |

---

## Rencana Kontinjensi (Jika Risiko Terjadi di Produksi)

1. **Kontinjensi R-01 (Adopsi WA tetap tinggi > 30% di Minggu ke-2):** Project Leader mengaudit divisi penyumbang request WA terbanyak, melakukan onboarding singkat 10 menit bersama koordinator divisi tersebut, dan menetapkan batas tegas bahwa hanya tiket dengan `REQ-YYYYMM-NNN` yang masuk jadwal desain mingguan PR.
2. **Kontinjensi R-02 (Header Sheet rusak atau terhapus):** Developer memulihkan versi sebelumnya melalui Google Sheets Version History (< 15 menit) atau melakukan restore dari arsip ekspor `.xlsx` terbaru, lalu mencabut izin edit langsung akun staf non-admin pada tab `Responses_Master`.
3. **Kontinjensi R-03 (Lonjakan tiket `Perlu Revisi Brief` > 30%):** System Analyst dan UI/UX mengevaluasi 5 alasan revisi tersering dari kolom `prNotes`, lalu memperketat helper text dan checklist pra-submit pada form `F2` di rilis tambalan berikutnya.
4. **Kontinjensi R-04 (Google Sheets API rate-limited atau down > 30 menit):** Developer menaikkan TTL cache baca publik menjadi 120 detik untuk menurunkan kuota baca, memeriksa anomali loop polling di klien, dan jika terjadi kegagalan berkepanjangan mengaktifkan banner pemberitahuan pemeliharaan serta mengalihkan pencatatan sementara ke backup lokal untuk disinkronkan ulang setelah layanan pulih.

---

## Jadwal Peninjauan Risk Register

- **Tinjauan 1 (Akhir Sprint 1):** Verifikasi mitigasi teknis untuk R-02 (skema adapter), R-03 (validasi form `F2`), dan R-04 (arsitektur cache/adapter).
- **Tinjauan 2 (Pra Go-Live / Akhir Sprint 2):** Verifikasi hasil uji negatif QA terhadap R-02/R-03/R-04 dan kesiapan SOP komunikasi R-01.
- **Tinjauan 3 (Bulan Pertama Pasca Go-Live):** Evaluasi data aktual dari `F10` (`webAdoptionRatePct`, proporsi `Perlu Revisi Brief`, dan `medianTriageHours`) untuk menentukan penyesuaian mitigasi.
