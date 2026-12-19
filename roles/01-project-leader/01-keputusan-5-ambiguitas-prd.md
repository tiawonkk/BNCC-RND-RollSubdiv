# Keputusan Resmi: Penguncian 5 Ambiguitas PRD ReqPR - WEB

- **Proyek:** ReqPR - WEB (Cluster 1: PR: Request Publikasi yang Tercecer)
- **Role & PIC:** Project Leader (Albertus Kevin Tandiono)
- **Status Dokumen:** Final / Terkunci (Baseline untuk Sesi 02 s.d. Sesi 07)
- **Referensi Kontrak Kode:** `web/src/types/reqpr.ts`, `web/src/lib/constants.ts`, `web/.env.example`, `sessions/session-00-foundation/SESSION_SUMMARY.md`

Dokumen ini mengunci lima keputusan arsitektur dan operasional yang sebelumnya terbuka di PRD. Seluruh tim System Analyst, UI/UX, Developer, dan QA wajib mengacu pada ketetapan di bawah ini agar tidak terjadi asumsi ganda saat implementasi.

---

## Ringkasan 5 Keputusan Terkunci

| No | Area Ambiguitas PRD | Keputusan Final | Lokasi Kontrak di Kode |
| :--- | :--- | :--- | :--- |
| 1 | Bentuk storage aktif `XLSX Master` | Target produksi: Google Sheets native (tab `Responses_Master`) dengan fitur ekspor `.xlsx`. Mode pengembangan/demo: `REQPR_DATA_MODE=dummy` menggunakan `web/data/reqpr-master.json` melalui adapter penyimpanan yang siap migrasi ke Google Sheets API. | `web/.env.example`, `web/src/types/reqpr.ts` (`MasterDatabase`), `web/package.json` (`xlsx`) |
| 2 | Daftar baku status & transisi | 5 status tetap: `Menunggu ACC`, `Perlu Revisi Brief`, `Diterima (ACC)`, `Diproses`, `Selesai`, tunduk pada matriks transisi tervalidasi server. | `web/src/types/reqpr.ts` (`RequestStatus`), `web/src/lib/constants.ts` (`REQUEST_STATUSES`, `STATUS_META`) |
| 3 | Skema ID unik tiket | `REQ-YYYYMM-NNN` (immutable, berbasis bulan pengajuan dan counter sekuensial per bulan) agar stabil saat data disortir atau difilter. | `web/src/types/reqpr.ts` (`DesignRequest.ticketId`), `web/data/seed.json` |
| 4 | Alur setelah `Perlu Revisi Brief` | Pemohon membaca alasan revisi (`prNotes`) di halaman Cek Status Publik (`F7`), melengkapi aset pada tautan Drive yang sama atau mengirim teks revisi brief sambil menyebut `ticketId`, lalu mengonfirmasi ke PR untuk verifikasi ulang. | `web/src/types/reqpr.ts` (`PublicDesignRequest`, `prNotes`), `web/data/seed.json` (`REQ-202612-010`, `REQ-202612-011`) |
| 5 | Mekanisme login internal Dashboard PR | Signed HMAC-SHA256 HTTP-only cookie dengan dua opsi kredensial internal dari `.env`: Kode Akses Internal (`PR-CLUSTER1-2026`) atau email & password (`pr@reqpr.local`). | `web/.env.example`, `web/src/lib/constants.ts` (`DUMMY_PR_CREDENTIALS`), `web/src/types/reqpr.ts` (`PRSessionUser`) |

---

## Keputusan 1: Bentuk Storage Aktif `XLSX Master`

### Ketetapan
1. **Target Produksi (`REQPR_DATA_MODE=google_sheets`):** Sumber kebenaran utama adalah **Google Sheets native** (nama tab baku: `Responses_Master`) yang diakses server Next.js melalui Google Sheets API dengan kredensial Service Account (`GOOGLE_SHEETS_SPREADSHEET_ID`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY`, `GOOGLE_SHEETS_TAB_NAME`). Kebutuhan berkas `.xlsx` untuk dokumentasi atau rapat evaluasi dipenuhi lewat endpoint ekspor on-demand menggunakan pustaka `xlsx` (`SheetJS`).
2. **Mode Aktif Pengembangan & Demo (`REQPR_DATA_MODE=dummy`):** Seluruh operasi baca/tulis diarahkan ke berkas lokal `web/data/reqpr-master.json` (yang diinisialisasi otomatis dari `web/data/seed.json` bila belum ada).
3. **Kewajiban Pola Adapter:** Akses data wajib dibungkus di belakang antarmuka repository tunggal (misalnya `RequestRepository` dengan metode `list`, `getByTicketId`, `create`, `update`, `listNotifications`, `appendNotification`). Route handler API tidak boleh mengakses JSON atau Google Sheets secara langsung agar perpindahan mode cukup mengubah variabel `REQPR_DATA_MODE` di `.env`.

### Alasan Teknis
Menggunakan berkas `.xlsx` mentah di Google Drive sebagai basis data aktif berisiko menyebabkan file lock conflict dan korupsi berkas saat dua anggota PR memperbarui status bersamaan. Google Sheets API menangani konkurensi baris secara native, menyimpan riwayat revisi otomatis, serta dapat terhubung langsung dengan Google Form eksisting (`sourceChannel: "GForm Terintegrasi"`).

### Batasan Operasional
- Pengguna tidak diizinkan mengedit header baris pertama pada `Responses_Master` secara manual.
- Seluruh field skema `DesignRequest` (20 kolom) harus dipetakan berdasarkan nama header kolom, bukan nomor indeks kolom keras (*hardcoded*), agar perubahan posisi kolom tidak mematahkan pembacaan data.

---

## Keputusan 2: Daftar Baku 5 Status & Aturan Transisi

### Ketetapan Enum Status
Aplikasi hanya mengenali 5 nilai string persis sesuai `REQUEST_STATUSES` di `web/src/lib/constants.ts`:

1. `Menunggu ACC`: status bawaan saat tiket baru berhasil dibuat via `F2` atau masuk dari GForm.
2. `Perlu Revisi Brief`: brief atau aset belum memenuhi syarat produksi (contoh: tautan Drive terkunci atau copywriting belum final).
3. `Diterima (ACC)`: brief dinyatakan lengkap oleh PR dan resmi masuk antrean pengerjaan.
4. `Diproses`: tiket aktif dikerjakan oleh desainer PR pada Figma/Canva.
5. `Selesai`: berkas desain final sudah diunggah ke Google Drive PR dan tautannya tervalidasi.

### Matriks Transisi yang Diizinkan

| Status Asal | Status Tujuan yang Diizinkan | Syarat Validasi Server (Mandatory) | Efek Samping Otomatis |
| :--- | :--- | :--- | :--- |
| `Menunggu ACC` | `Perlu Revisi Brief` | `prNotes` wajib diisi (minimal 10 karakter) menjelaskan bagian yang kurang. | Perbarui `updatedAt`. |
| `Menunggu ACC` | `Diterima (ACC)` | Brief dinyatakan layak; `picDesigner` opsional saat ACC. | Isi `acceptedAt` (jika masih `null`), perbarui `updatedAt`, picu notifikasi email `F9` (`triggerStatus: "Diterima (ACC)"`). |
| `Perlu Revisi Brief` | `Menunggu ACC` | Konfirmasi kelengkapan diterima dari pemohon; `prNotes` diperbarui. | Perbarui `updatedAt`. |
| `Perlu Revisi Brief` | `Diterima (ACC)` | Tim PR langsung memverifikasi kelengkapan revisi tanpa antre ulang. | Isi `acceptedAt` (jika `null`), perbarui `updatedAt`, picu notifikasi email `F9` (`Diterima (ACC)`). |
| `Diterima (ACC)` | `Diproses` | `picDesigner` wajib terisi nama desainer yang bertugas. | Perbarui `updatedAt`. |
| `Diterima (ACC)` | `Perlu Revisi Brief` | `prNotes` wajib menjelaskan kendala baru yang ditemukan sebelum eksekusi. | Perbarui `updatedAt`. |
| `Diproses` | `Selesai` | `gdriveResultUrl` wajib berisi URL Google Drive valid (`https://drive.google.com/...` atau `https://docs.google.com/...`). | Isi `completedAt`, perbarui `updatedAt`, picu notifikasi email `F9` (`triggerStatus: "Selesai"`). |
| `Diproses` | `Perlu Revisi Brief` | `prNotes` wajib diisi apabila revisi konten dari pemohon menghentikan pengerjaan. | Perbarui `updatedAt`. |
| `Selesai` | `Diproses` | Hanya untuk reopen terbatas bila ada koreksi final; `prNotes` wajib mencantumkan alasan reopen. | Kosongkan `completedAt` hingga diselesaikan kembali; perbarui `updatedAt`. |

### Transisi Terlarang
- Loncatan langsung dari `Menunggu ACC` ke `Diproses` atau `Selesai` ditolak oleh server (HTTP `400 Bad Request`).
- Perubahan ke `Selesai` dengan `gdriveResultUrl` kosong atau berformat non-URL/non-Drive ditolak oleh server.
- Penulisan status di luar 5 nilai baku ditolak oleh validator skema.

---

## Keputusan 3: Skema ID Unik Tiket `REQ-YYYYMM-NNN`

### Ketetapan
1. Setiap permintaan yang masuk wajib menerima kunci primer `ticketId` berformat **`REQ-YYYYMM-NNN`** (regex: `^REQ-\d{6}-\d{3}$`), misalnya `REQ-202612-001`.
2. `YYYYMM` dibentuk dari tahun dan bulan saat tiket dicatat (`submittedAt` pada zona waktu operasional WIB / UTC+7, atau konsisten sesuai konvensi server yang ditetapkan System Analyst).
3. `NNN` adalah urutan numerik 3 digit (`001` hingga `999`) yang dihitung dari `max(NNN pada bulan YYYYMM) + 1`, bukan dari jumlah total baris (`rows.length + 1`), sehingga penghapusan atau pengarsipan baris lama tidak pernah memicu duplikasi ID.
4. `ticketId` bersifat **immutable** (tidak boleh diubah setelah terbuat) dan menjadi parameter tunggal pada endpoint `GET/PATCH /api/requests/[ticketId]` serta acuan pencarian pada halaman publik `F7`.

### Alasan Teknis
Tim PR rutin menyortir antrean berdasarkan `deadlineAt` terdekat maupun memfilter berdasarkan `picDesigner`. Apabila sistem memakai nomor baris spreadsheet sebagai identifier, aksi sortir akan membuat operasi `PATCH` menimpa tiket yang salah. Penggunaan `REQ-YYYYMM-NNN` menjamin referensi yang stabil di seluruh lapisan aplikasi dan komunikasi manusia.

---

## Keputusan 4: Alur Operasional Setelah Status `Perlu Revisi Brief`

Karena fitur akun/login pemohon (`F11`) dan unggah berkas ke server web (`F12`) ditetapkan **Out-of-Scope**, alur penyelesaian revisi brief dikunci menjadi 4 langkah baku:

1. **Pencatatan Alasan oleh Tim PR:** PR mengubah status tiket menjadi `Perlu Revisi Brief` dan wajib menulis kekurangan secara rinci di `prNotes` (misalnya jenis aset yang kurang, akses Drive masih terkunci, atau teks copywriting yang belum final).
2. **Pengecekan Mandiri oleh Pemohon (`F7`):** Pemohon membuka halaman Cek Status Publik (`/status`) tanpa login, mencari tiket berdasarkan `ticketId`, judul, atau divisi, lalu membaca isi `prNotes`.
3. **Pelengkapan Aset / Teks pada Referensi yang Sama:**
   - Jika masalahnya berupa aset atau izin folder, pemohon mengunggah berkas yang kurang atau membuka akses (*Anyone with the link - Viewer*) pada **tautan Google Drive yang sama** (`assetDriveUrl`) agar PR tidak perlu berpindah folder.
   - Jika masalahnya berupa teks copywriting atau tautan Drive belum sempat dilampirkan, pemohon mengirimkan teks revisi atau tautan Drive baru dengan mencantumkan nomor `ticketId` kepada narahubung PR. Pemohon **dilarang** membuat tiket baru untuk acara yang sama agar antrean tidak ganda.
4. **Verifikasi Ulang & Pemulihan Antrean:** Setelah pemohon mengonfirmasi perbaikan, PR mengecek ulang folder/catatan tersebut. Bila lengkap, PR mengubah status ke `Menunggu ACC` atau langsung `Diterima (ACC)` serta mencatat pembaruan di `prNotes`.

### Aturan SLA pada Kondisi Revisi
- Selama tiket berada pada status `Perlu Revisi Brief`, penghitungan SLA respon triage 12 jam kerja dihentikan sementara.
- Jika keterlambatan revisi membuat tenggat awal (`deadlineAt`) melanggar lead time minimum (`H-5` Poster/Feed/Story, `H-7` Spanduk/Banner, `H-10` Paket Lengkap), PR berhak mendiskusikan penyesuaian tenggat baru dan menuliskannya di `prNotes`.

---

## Keputusan 5: Mekanisme Login Internal Dashboard PR

### Ketetapan
1. **Model Sesi:** Autentikasi menggunakan **signed cookie HMAC-SHA256** dengan atribut `HttpOnly`, `SameSite=Lax`, `Path=/`, `Max-Age=28800` (8 jam kerja), dan `Secure` aktif di lingkungan production HTTPS. Payload cookie memuat identitas sesi (`email`, `name`, `role: "Tim PR"`, `exp`) yang ditandatangani memakai `REQPR_SESSION_SECRET` dari `.env`.
2. **Dua Jalur Masuk Internal:** Halaman login `/pr/login` menyediakan dua opsi validasi yang setara terhadap nilai di `.env`:
   - **Kode Akses Internal:** dicocokkan terhadap `REQPR_PR_ACCESS_CODE` (default pengembangan: `PR-CLUSTER1-2026`). Cocok untuk akses cepat harian seluruh staf PR.
   - **Email & Kata Sandi Internal:** dicocokkan terhadap `REQPR_PR_EMAIL` dan `REQPR_PR_PASSWORD` (default pengembangan: `pr@reqpr.local` / `PR-Cluster1-2026`).
3. **Cakupan Proteksi:**
   - Wajib terautentikasi (mengembalikan HTTP `401` pada API atau redirect ke `/pr/login` pada halaman UI): `/pr/dashboard`, `/pr/requests/*`, `/pr/stats`, `GET /api/requests` (data ber-PII), `PATCH /api/requests/[ticketId]`, `GET /api/export`, `GET /api/notifications`, `GET /api/stats`.
   - Terbuka tanpa login (publik): `/`, `/request`, `/status`, `POST /api/requests`, `GET /api/public/requests` (wajib bertipe `PublicDesignRequest` tanpa nomor WA dan email).
4. **Kebijakan Keamanan Kredensial:** Nilai fallback pada `DUMMY_PR_CREDENTIALS` di `web/src/lib/constants.ts` hanya berlaku untuk demonstrasi dan pengujian lokal. Sebelum Go-Live, Project Leader dan Developer wajib mengganti `REQPR_SESSION_SECRET`, `REQPR_PR_ACCESS_CODE`, dan `REQPR_PR_PASSWORD` pada environment production dengan nilai acak berentropi tinggi dan tidak menyimpannya di repositori Git.
