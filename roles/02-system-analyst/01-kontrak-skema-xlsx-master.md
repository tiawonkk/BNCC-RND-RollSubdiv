# Kontrak Skema XLSX Master (`ReqPR_Master`)

- **Proyek:** ReqPR - WEB (Cluster 1 — PR: Request Publikasi yang Tercecer)
- **Peran:** System Analyst (Christian Immanuel Valerio & Dewi Salsabila Ramadhani)
- **Sumber Kontrak Data:** `web/src/types/reqpr.ts` & `web/src/lib/constants.ts` (Versi Skema `1.0.0`)
- **Status Dokumen:** Terkunci (*Contract-Locked* untuk Sesi 02 s.d. Sesi 07)

---

## 1. Catatan Verifikasi Kontrak Jumlah Kolom

Berdasarkan inspeksi langsung pada definisi `interface DesignRequest` di `web/src/types/reqpr.ts` (baris 16–37), kontrak data memiliki **20 field** (bukan 19). Rinciannya terdiri atas 1 kolom stempel waktu otomatis Google Form (`submittedAt`), 10 field masukan pemohon dari `CreateRequestInput`, dan 9 kolom operasional internal tim PR/sistem.

Seluruh **20 kolom** tersebut dipetakan 1-ke-1 ke rentang `A:T` pada sheet `Responses_Master` agar struktur file Excel lokal (`ReqPR_Master_Dummy.xlsx`), Google Sheets resmi (`ReqPR_Master`), Google Apps Script, dan backend Next.js tidak mengalami pergeseran indeks kolom.

Urutan kolom dirancang mengikuti arsitektur integrasi Google Form:
- **Kolom `A` s.d. `K` (11 kolom):** Diisi otomatis oleh respons Google Form (atau melalui API `POST /api/requests` dari `ReqPR - WEB`).
- **Kolom `L` s.d. `T` (9 kolom):** Kolom tambahan di sisi kanan untuk manajemen tiket, status triage, SLA, arsip hasil, dan pelacakan kanal sumber. Penempatan di sebelah kanan mencegah respons Google Form menimpa catatan operasional tim PR.

---

## 2. Pemetaan 1-ke-1 Sheet `Responses_Master` (`A:T`)

| Kolom | Header Baku di `Responses_Master` | Field `DesignRequest` (`reqpr.ts`) | Tipe Data (TS / Excel & Sheets) | Status Pengisian | Aturan Validasi | Visibilitas F7 | Proteksi (`Protected Ranges`) |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `A` | `Timestamp Submit` | `submittedAt` | `string` (ISO 8601) / DateTime `yyyy-mm-dd hh:mm:ss` | Otomatis saat submit | Wajib valid timestamp UTC/WIB; tidak boleh kosong atau tanggal masa depan | **Publik F7** | Terkunci (Hanya Owner / Script; warning-only untuk Editor PR) |
| `B` | `Divisi Pengaju` | `division` | `string` / Text (Dropdown) | Wajib saat submit | Harus salah satu dari 8 enum `DIVISIONS` di `constants.ts` | **Publik F7** | Terkunci (Jejak brief awal; warning-only untuk Editor PR) |
| `C` | `Nama Pemohon` | `requesterName` | `string` / Text | Wajib saat submit | Panjang 2–100 karakter; bukan karakter kosong | **Publik F7** | Terkunci (Jejak brief awal; warning-only untuk Editor PR) |
| `D` | `Kontak Pemohon (WA/Chat)` | `requesterContact` | `string` / Text | Wajib saat submit | Nomor WA (`08xx` / `62xx`, 9–16 digit dengan/tanpa tanda hubung) atau handle chat `@username` | **Internal PR Only (DILARANG TAMPIL DI F7)** | Terkunci (Jejak brief awal; spreadsheet wajib `Restricted`) |
| `E` | `Email Pemohon` | `requesterEmail` | `string` / Text (Email) | Wajib saat submit | Format email valid (`requireTextIsEmail()` / RFC 5322 dasar); digunakan untuk notifikasi F9 | **Internal PR Only (DILARANG TAMPIL DI F7)** | Terkunci (Jejak brief awal; spreadsheet wajib `Restricted`) |
| `F` | `Judul Materi / Acara` | `title` | `string` / Text | Wajib saat submit | Panjang 5–150 karakter; ringkas dan mencerminkan acara/materi | **Publik F7** | Terkunci (Jejak brief awal; warning-only untuk Editor PR) |
| `G` | `Format Media` | `mediaFormat` | `MediaFormat` / Text (Dropdown) | Wajib saat submit | Harus salah satu dari 6 enum `MEDIA_FORMATS` di `constants.ts` | **Publik F7** | Terkunci (Jejak brief awal; warning-only untuk Editor PR) |
| `H` | `Ukuran & Rasio Spesifik` | `dimensionsNote` | `string` / Text | Wajib saat submit | Panjang 3–250 karakter; mencantumkan dimensi px/cm/kertas atau rasio aspek | **Publik F7** | Terkunci (Jejak brief awal; warning-only untuk Editor PR) |
| `I` | `Teks Wajib (Copywriting)` | `copywriting` | `string` / Long Text | Wajib saat submit | Minimal 15 karakter; harus teks final tanpa placeholder seperti "menyusul" atau "TBD" | **Publik F7** | Terkunci (Jejak brief awal; warning-only untuk Editor PR) |
| `J` | `Link Aset Mentah (GDrive)` | `assetDriveUrl` | `string` / Text (URL) | Opsional saat submit | Boleh kosong jika tidak butuh foto/logo tambahan; jika diisi wajib diawali `https://drive.google.com/` atau `https://docs.google.com/` dengan akses *Viewer* | **Publik F7** | Terkunci (Jejak brief awal; warning-only untuk Editor PR) |
| `K` | `Tanggal Deadline` | `deadlineAt` | `string` (`YYYY-MM-DD`) / Date `yyyy-mm-dd` | Wajib saat submit | Tanggal valid format `YYYY-MM-DD`; dievaluasi terhadap SLA lead time (`H-5`, `H-7`, atau `H-10` hari kerja) | **Publik F7** | Terkunci (Jejak brief awal; warning-only untuk Editor PR) |
| `L` | `Ticket ID` | `ticketId` | `string` / Text | Otomatis sistem | Pola unik `^REQ-[0-9]{6}-[0-9]{3}$` (`REQ-YYYYMM-NNN`); imun terhadap pengurutan baris | **Publik F7** | **Terkunci Ketat** (Hanya Owner / Apps Script / API) |
| `M` | `Status` | `status` | `RequestStatus` / Text (Dropdown) | Otomatis default `Menunggu ACC`, lalu Tim PR | Harus salah satu dari 5 enum `REQUEST_STATUSES`; transisi ke `Selesai` wajib disertai kolom `S` valid | **Publik F7** | Dapat diedit Tim PR (Wajib Data Validation Dropdown) |
| `N` | `PR Notes` | `prNotes` | `string` / Long Text | Opsional (Wajib jika `Perlu Revisi Brief`) | Maksimal 1.000 karakter; wajib diisi alasan spesifik jika status `Perlu Revisi Brief` | **Publik F7** | Dapat diedit Tim PR |
| `O` | `PIC Designer` | `picDesigner` | `string` / Text (Dropdown) | Diisi Tim PR saat ACC/Diproses | Kosong atau nama dari daftar `PR_DESIGNERS` (`constants.ts`) | **Publik F7** | Dapat diedit Tim PR (Data Validation Dropdown) |
| `P` | `Timestamp ACC` | `acceptedAt` | `string \| null` / DateTime `yyyy-mm-dd hh:mm:ss` | Otomatis saat status -> `Diterima (ACC)` | Kosong (`null`) sebelum ACC; diisi sekali saat pertama kali berstatus `Diterima (ACC)` dan tidak ditimpa ulang | **Publik F7** | **Terkunci Ketat** (Hanya Owner / Apps Script / API) |
| `Q` | `Timestamp Selesai` | `completedAt` | `string \| null` / DateTime `yyyy-mm-dd hh:mm:ss` | Otomatis saat status -> `Selesai` | Kosong (`null`) sebelum `Selesai`; wajib >= `Timestamp Submit` | **Publik F7** | **Terkunci Ketat** (Hanya Owner / Apps Script / API) |
| `R` | `Updated At` | `updatedAt` | `string` / DateTime `yyyy-mm-dd hh:mm:ss` | Otomatis setiap perubahan | Diperbarui otomatis saat submit maupun setiap kali Tim PR mengubah status/catatan/PIC/hasil | **Publik F7** | **Terkunci Ketat** (Hanya Owner / Apps Script / API) |
| `S` | `Link Hasil GDrive` | `gdriveResultUrl` | `string` / Text (URL) | Wajib sebelum status -> `Selesai` | Kosong sebelum selesai; saat status `Selesai` wajib diawali `https://drive.google.com/` (folder atau file arsip PR) | **Publik F7** | Dapat diedit Tim PR (Validasi URL sebelum `Selesai`) |
| `T` | `Source Channel` | `sourceChannel` | `"ReqPR - WEB" \| "GForm Terintegrasi"` / Text | Otomatis sistem | Hanya menerima nilai `"ReqPR - WEB"` (dari portal web) atau `"GForm Terintegrasi"` (submit langsung di GForm) | **Publik F7** | **Terkunci Ketat** (Hanya Owner / Apps Script / API) |

---

## 3. Kebijakan Privasi F7 (Cek Status Antrean Tanpa Login)

Fitur **F7** memungkinkan pemohon dari seluruh divisi memantau progres tiket tanpa perlu login. Karena halaman tersebut bersifat terbuka di tingkat internal organisasi, pemisahan data pribadi (*Personally Identifiable Information*) ditegakkan pada tiga lapisan:

1. **Lapisan Kontrak Tipe (`web/src/types/reqpr.ts`):**
   Tipe `PublicDesignRequest` didefinisikan secara eksplisit sebagai:
   ```ts
   export type PublicDesignRequest = Omit<
     DesignRequest,
     "requesterContact" | "requesterEmail"
   >;
   ```
   Kolom `D` (`requesterContact` / nomor WhatsApp atau ID chat) dan Kolom `E` (`requesterEmail` / alamat email pribadi pemohon) **dilarang keras** tampil pada halaman publik F7 maupun dikembalikan dalam payload JSON endpoint publik (`GET /api/public/requests`).
2. **Lapisan API Server:**
   Penyaringan atribut wajib dilakukan di sisi server (*server-side projection*) sebelum data dikirim ke browser, bukan disembunyikan lewat CSS atau komponen frontend.
3. **Lapisan Google Sheets (`ReqPR_Master`):**
   Pengaturan berbagi file Google Sheets `ReqPR_Master` wajib berstatus **Restricted** (hanya dapat dibuka oleh akun resmi PR, anggota tim PR terdaftar, dan akun Service Account aplikasi web). Tautan file Google Sheets tidak boleh disebarkan sebagai tautan publik "Anyone with the link".

---

## 4. Referensi Enum Baku (`web/src/lib/constants.ts`)

Seluruh dropdown pada Google Form, Data Validation di Google Sheets, dan validasi payload API harus mengacu persis (sensitif terhadap huruf besar/kecil dan spasi) pada daftar berikut:

### 4.1 Enum `RequestStatus` (Kolom `M`)
1. `Menunggu ACC`
2. `Perlu Revisi Brief`
3. `Diterima (ACC)`
4. `Diproses`
5. `Selesai`

### 4.2 Enum `MediaFormat` (Kolom `G`)
1. `Poster Acara (A3 / 4:5)`
2. `Feed Instagram (4:5 / 1:1)`
3. `Instagram Story (9:16)`
4. `Spanduk / Banner (Landscape)`
5. `Pengumuman Resmi (PDF / 4:5)`
6. `Paket Publikasi Lengkap`

### 4.3 Daftar `DIVISIONS` (Kolom `B`)
1. `Event & Activation`
2. `Research & Development (RnD)`
3. `Learning & Training (LnT)`
4. `Human Resource (HRD)`
5. `External Relations`
6. `Marketing & Sponsorship`
7. `Finance & Operations`
8. `Teknologi & Infrastruktur`

### 4.4 Daftar `PR_DESIGNERS` (Kolom `O`)
1. `Raka Mahendra`
2. `Alya Putri Maharani`
3. `Dimas Prakoso`
4. `Keisha Aurelia`

---

## 5. Matriks Transisi Status & Syarat Wajib

| Status Awal | Status Tujuan yang Sah | Syarat Wajib Sebelum Transisi | Efek Otomatis Sistem |
| :--- | :--- | :--- | :--- |
| *(Tiket Baru)* | `Menunggu ACC` | Seluruh field wajib `CreateRequestInput` valid | Generate `Ticket ID` (`REQ-YYYYMM-NNN`), isi `submittedAt`, `updatedAt`, `sourceChannel` |
| `Menunggu ACC` | `Perlu Revisi Brief` | Kolom `N` (`PR Notes`) wajib diisi daftar kekurangan brief secara spesifik | Perbarui `updatedAt`; jam SLA produksi dijeda |
| `Menunggu ACC` | `Diterima (ACC)` | Seluruh poin checklist brief terpenuhi | Isi `acceptedAt` (jika masih kosong), perbarui `updatedAt`, kirim email F9 & catat ke `Email_Log` |
| `Perlu Revisi Brief` | `Menunggu ACC` / `Diterima (ACC)` | Pemohon telah melengkapi revisi brief atau membuka akses Drive | Jika langsung ke `Diterima (ACC)`, isi `acceptedAt` dan kirim email F9 |
| `Diterima (ACC)` | `Diproses` | Disarankan mengisi `PIC Designer` (Kolom `O`) | Perbarui `updatedAt` |
| `Diproses` | `Selesai` | Kolom `S` (`Link Hasil GDrive`) wajib diisi URL valid diawali `https://drive.google.com/` | Isi `completedAt`, perbarui `updatedAt`, kirim email F9 berisi tautan Drive & catat ke `Email_Log` |
| `Diproses` | `Perlu Revisi Brief` | Kolom `N` (`PR Notes`) wajib diisi alasan hambatan (misal logo partner bermasalah) | Perbarui `updatedAt` |

---

## 6. Spesifikasi `Protected Ranges` di Google Sheets

Agar struktur tabel dan integritas KPI tidak rusak akibat salah ketik atau penghapusan header, aturan proteksi berikut diterapkan secara otomatis oleh fungsi `setupReqPRWorkspace()` pada `04-setup-google-workspace.gs`:

| Target Sheet & Rentang | Tingkat Proteksi | Siapa yang Boleh Mengedit | Tujuan Kontrol |
| :--- | :--- | :--- | :--- |
| `Responses_Master!A1:T1` | **Terkunci Ketat** (*Owner Only*) | Hanya akun Owner PR | Mencegah perubahan nama header yang dapat memutus pembacaan API & Apps Script |
| `Responses_Master!L2:L1000` | **Terkunci Ketat** (*Owner Only*) | Hanya Owner / Apps Script / API | Menjaga keunikan dan format baku `Ticket ID` (`REQ-YYYYMM-NNN`) |
| `Responses_Master!P2:R1000` | **Terkunci Ketat** (*Owner Only*) | Hanya Owner / Apps Script / API | Mencegah manipulasi manual `Timestamp ACC`, `Timestamp Selesai`, dan `Updated At` untuk integritas KPI #2 |
| `Responses_Master!T2:T1000` | **Terkunci Ketat** (*Owner Only*) | Hanya Owner / Apps Script / API | Menjaga akurasi `Source Channel` untuk KPI #1 |
| `Responses_Master!A2:K1000` | **Warning Only** (*Tampilkan Peringatan*) | Tim PR (setelah konfirmasi dialog) | Melindungi data brief asli pemohon dari penyuntingan tidak sengaja, namun tetap memberi ruang koreksi administratif jika pemohon salah ketik email/link |
| `Responses_Master!M2:O1000` dan `S2:S1000` | **Terbuka untuk Tim PR** | Seluruh Editor Tim PR | Area kerja harian triage (`Status`, `PR Notes`, `PIC Designer`, dan `Link Hasil GDrive`) |
| `Rekap_KPI_Bulanan` (seluruh sheet kecuali sel input audit manual shadow request) | **Terkunci Ketat** (*Owner Only*) | Hanya Owner PR | Melindungi seluruh rumus KPI agar tidak terhapus secara tidak sengaja |
| `Email_Log` (seluruh sheet) | **Terkunci Ketat** (*Owner Only*) | Hanya Owner / Apps Script / API | Menjaga audit trail notifikasi F9 bersifat *append-only* |

---

## 7. Skema Sheet Pendukung Lainnya

### 7.1 Sheet `Email_Log` (11 Kolom, `A:K`)
Memetakan 1-ke-1 terhadap `interface EmailNotificationLog` di `web/src/types/reqpr.ts` (baris 68–80):

| Kolom | Header Baku `Email_Log` | Field `EmailNotificationLog` | Tipe & Format | Keterangan |
| :---: | :--- | :--- | :--- | :--- |
| `A` | `ID Log` | `id` | Text (`MAIL-YYYYMM-NNN`) | ID unik log notifikasi |
| `B` | `Ticket ID` | `ticketId` | Text (`REQ-YYYYMM-NNN`) | Referensi tiket di `Responses_Master` |
| `C` | `Nama Penerima` | `recipientName` | Text | Diambil dari `requesterName` |
| `D` | `Email Penerima` | `recipientEmail` | Text (Email) | **Internal PR Only**; diambil dari `requesterEmail` |
| `E` | `Divisi` | `division` | Text | Diambil dari `division` |
| `F` | `Judul Materi` | `title` | Text | Diambil dari `title` |
| `G` | `Status Pemicu` | `triggerStatus` | `"Diterima (ACC)" \| "Selesai"` | Hanya dua status yang memicu email F9 |
| `H` | `Subjek Email` | `subject` | Text | Pola baku: `[ReqPR - WEB] <Label>: <Ticket ID>` |
| `I` | `Ringkasan Isi` | `bodyPreview` | Long Text | Cuplikan isi email termasuk link Drive jika `Selesai` |
| `J` | `Waktu Terkirim` | `sentAt` | DateTime `yyyy-mm-dd hh:mm:ss` | Stempel waktu pengiriman |
| `K` | `Mode Pengiriman` | `deliveryMode` | `"DUMMY_LOG" \| "SMTP_READY"` | `DUMMY_LOG` pada mode lokal; `SMTP_READY` pada Apps Script `MailApp` / SMTP aktif |

### 7.2 Sheet `Rekap_KPI_Bulanan`
Sheet analitik otomatis berisi ringkasan 3 KPI utama (adopsi kanal web, median waktu triage ACC, validitas link hasil Google Drive), KPI pendukung (*on-time completion*), distribusi per status, breakdown per divisi, beban kerja per desainer, serta tabel helper non-array untuk kalkulasi median lintas Excel dan Google Sheets. Rumus rinci terdokumentasi di `03-checklist-validasi-baseline-kpi.md`.

---

## 8. Aturan Pembuatan `Ticket ID` (`REQ-YYYYMM-NNN`)

1. **Format:** `REQ-` diikuti tahun dan bulan pengajuan (`YYYYMM` berdasarkan zona waktu `Asia/Jakarta`), tanda hubung, dan 3 digit nomor urut nol-berawalan (`001` s.d. `999`). Contoh: `REQ-202612-014`.
2. **Independen terhadap Posisi Baris:** Nomor urut tidak boleh dihitung dari `rowIndex - 1` karena pengurutan (*sorting*) atau penyaringan baris akan merusak keterkaitan ID. Sistem selalu memindai nilai maksimum pada bulan `YYYYMM` yang sama di kolom `L`, lalu menambahkannya dengan `1`.
3. **Anti-Tabrakan (*Concurrency Safety*):** Pada Google Apps Script, pembuatan `Ticket ID` dibungkus dengan `LockService.getScriptLock().tryLock(15000)` agar dua pemohon yang mengirim formulir pada detik yang sama tidak memperoleh nomor tiket kembar.
