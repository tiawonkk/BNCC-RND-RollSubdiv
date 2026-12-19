# Test Plan & Matriks Test Cases — ReqPR - WEB

- **Proyek:** ReqPR - WEB (Cluster 1: PR: Request Publikasi yang Tercecer)
- **Tim QA & Documentation:** Marissa Davina Cahyono & Daniel Christofer
- **Versi Dokumen:** 1.0
- **Tanggal:** 19 Desember 2026
- **Cakupan Rilis:** MVP Portal Satu Pintu (`/`, `/request`, `/status`) & Dashboard Internal PR (`/pr`, `/pr/login`) dengan mode penyimpanan lokal (`dummy`) dan kesiapan migrasi Google Sheets (`google_sheets`).

---

## 1. Tujuan & Batasan Pengujian

Pengujian ini memverifikasi bahwa seluruh permintaan desain lintas divisi dapat masuk lewat satu kanal tanpa login, diproses oleh tim PR secara terukur, serta dapat dipantau pemohon tanpa membocorkan kontak pribadi.

**Dalam cakupan (In-Scope):**
- Validasi payload input dan aturan bisnis pada `F1` sampai `F10`.
- Keamanan privasi data publik (`PublicDesignRequest` pada `F7`) agar `requesterContact` (nomor WhatsApp) dan `requesterEmail` tidak pernah dikirim ke klien publik.
- Kontrol akses halaman `/pr` (dan sub-rute `/pr/*` selain `/pr/login`) beserta API internal (`GET /api/requests`, `PATCH /api/requests/[ticketId]`, `GET /api/stats`, `GET /api/export` / `GET /api/export/xlsx`, `GET /api/notifications`).
- Perhitungan KPI bulanan (`F10`) dan keutuhan struktur file ekspor `.xlsx` (`F8`: `Responses_Master`, `Rekap_KPI_Bulanan`, `Email_Log`).
- Responsivitas antarmuka mobile hingga desktop, kompatibilitas lintas browser, serta kepatuhan aksesibilitas WCAG 2.2 AA.

**Di luar cakupan (Out-of-Scope):**
- Pengujian pengiriman email SMTP ke server eksternal (pada rilis MVP, logika notifikasi diverifikasi melalui `email-outbox.json` dengan `deliveryMode: "DUMMY_LOG"`).
- Pengujian beban tinggi (load testing > 500 concurrent users), mengingat skala pemakaian internal organisasi berada pada kisaran puluhan permintaan per bulan.

---

## 2. Strategi & Lapisan Pengujian

| Lapisan Uji | Alat / Metode | Cakupan Utama | Kriteria Lulus |
| :--- | :--- | :--- | :--- |
| Unit & Contract Test | Vitest (`web/tests/reqpr.test.ts`) | `@/lib/validation`, `@/lib/auth`, `@/lib/store`, `@/lib/xlsx-export` | 100% assertion lulus tanpa mengubah data seed permanen |
| API & Integration Test | Vitest + `fetch` / Next.js Route Handlers | `POST/GET /api/requests`, `PATCH /api/requests/[id]`, `POST/DELETE /api/auth/*`, `GET /api/export/xlsx` | Kode status HTTP (200/201/400/401/404) dan skema JSON sesuai kontrak |
| UI & E2E Manual / Browser | Chrome DevTools, Safari, Edge, Firefox | Alur pemohon (`/`, `/request`, `/status`), alur PR (`/pr/login`, `/pr`), state `loading/empty/error` | 25 kasus uji (`TC-01` s.d. `TC-25`) berstatus Pass tanpa cacat Severity S1/S2 |
| Aksesibilitas & Visual | Lighthouse Accessibility, axe DevTools, keyboard-only navigation | Rasio kontras warna, target sentuh mobile, fokus keyboard, `prefers-reduced-motion` | Skor kontras `>= 4.5:1`, nol jebakan fokus keyboard, target tombol mobile `>= 40px` |

---

## 3. Matriks Lingkungan, Perangkat & Aksesibilitas

### 3.1 Cakupan Viewport & Perangkat

| Kategori | Lebar Viewport Uji | Perangkat Referensi | Aturan Verifikasi Tata Letak |
| :--- | :--- | :--- | :--- |
| Mobile Minimum | `360 x 800 px` | Android kelas menengah (Chrome) | Tidak ada horizontal scroll (`scrollWidth <= innerWidth`), seluruh tombol aksi & input memiliki tinggi minimal `40px` (disarankan `44px` pada CTA utama) |
| Mobile Umum | `390 x 844 px` | iPhone 14/15 (Safari iOS) | Form pengajuan `/request` dan kartu antrean `/status` terbaca satu kolom rapi, sticky header tidak menutupi field aktif |
| Tablet | `768 x 1024 px` | iPad / tablet Android | Navigasi tidak patah ke dua baris, filter status dan divisi tetap mudah disentuh |
| Desktop Standar | `1280 x 800 px` | Laptop 13–14 inci | Tabel dashboard `/pr` menampilkan kolom tiket, judul, divisi, deadline, PIC, dan status tanpa memotong aksi utama |
| Desktop Lebar | `1440 x 900 px` | Monitor eksternal | Kontainer menjaga lebar baca maksimum agar teks tidak terlalu melebar, angka KPI rata dengan `tabular-nums` |

### 3.2 Matriks Kompatibilitas Lintas Browser

Pengujian manual dijalankan pada **2 rilis stabil terakhir** dari empat mesin browser utama:
- **Google Chrome** (2 versi terakhir, Desktop Windows/macOS & Android).
- **Apple Safari** (2 versi terakhir, macOS & iOS; verifikasi khusus pada `<input type="date">` dan unduhan `.xlsx`).
- **Microsoft Edge** (2 versi terakhir, Desktop Windows).
- **Mozilla Firefox** (2 versi terakhir, Desktop Windows/macOS).

### 3.3 Standar Aksesibilitas (WCAG 2.2 Level AA)

1. **Kontras Warna (`>= 4.5:1` untuk teks normal, `>= 3:1` untuk teks besar & komponen UI):**
   - Latar kanvas `#F8F7F4` dan permukaan kartu `#FFFFFF` dipasangkan dengan teks primer `#18181B`, teks sekunder `#3F3F46`, dan teks redup `#52525B`.
   - Seluruh 5 badge status pada `STATUS_META` (`web/src/lib/constants.ts`) wajib menjaga rasio `>= 4.5:1`:
     - `Menunggu ACC`: `#92400E` di atas `#FEF3C7`
     - `Perlu Revisi Brief`: `#991B1B` di atas `#FEE2E2`
     - `Diterima (ACC)`: `#1E40AF` di atas `#DBEAFE`
     - `Diproses`: `#075985` di atas `#E0F2FE`
     - `Selesai`: `#166534` di atas `#DCFCE7`
2. **Target Sentuh Mobile (`>= 40px`):** Tombol CTA, tab filter, input form, dan tombol aksi baris di viewport `360px` wajib memiliki tinggi `>= 40px` dengan jarak antar-elemen minimal `8px`.
3. **Navigasi Keyboard & Fokus:** Seluruh elemen interaktif dapat dijangkau via tombol `Tab` / `Shift+Tab` / `Enter` / `Escape` dengan indikator `*:focus-visible` (`2px solid #1D4ED8`, `outline-offset: 2px`).
4. **Semantik & Gerak:** Setiap `<input>`, `<select>`, dan `<textarea>` memiliki `<label>` eksplisit dan pesan error tertaut via `aria-describedby` atau `role="alert"`. Media query `prefers-reduced-motion: reduce` menonaktifkan transisi animasi.

---

## 4. Klasifikasi Cacat & Kriteria Rilis (Exit Criteria)

| Tingkat | Definisi | Contoh Cacat | Kebijakan Rilis |
| :--- | :--- | :--- | :--- |
| **S1 — Blocker** | Kebocoran data pribadi, bypass autentikasi, aplikasi crash, atau data tidak tersimpan | Nomor WA muncul di response `/status`, `/pr` bisa diedit tanpa login | Wajib 0 sebelum rilis |
| **S2 — Major** | Fitur `F1`–`F10` gagal sesuai aturan bisnis atau tombol tidak bisa ditekan di mobile `360px` | Status `Selesai` lolos tanpa URL Google Drive, file `.xlsx` korup | Wajib 0 sebelum rilis |
| **S3 — Minor** | Masalah tata letak ringan, typo label, atau ketidakkonsistenan spasi | Truncation judul terlalu pendek di layar `1280px` | Maksimal 2 dengan rencana perbaikan tercatat |

**Exit Criteria Rilis MVP:**
- 100% automated test (`npm test`) dan pengecekan tipe (`npm run typecheck`) lulus.
- 25 dari 25 kasus uji (`TC-01` s.d. `TC-25`) dieksekusi dengan status Pass.
- Nol cacat S1 dan S2 tersisa; seluruh perbaikan cacat telah diuji ulang (regression pass).

---

## 5. Matriks 25 Test Cases (`TC-01` s.d. `TC-25`)

Format: **Given** (kondisi awal), **When** (aksi penguji), **Then** (hasil terverifikasi).

| ID | Fitur / Area | Skenario | Given / When / Then | Prioritas | Jenis Uji |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-01** | `F1` Beranda & SLA | Akses beranda portal tanpa login & ringkasan SLA | **Given** pengguna belum login dan membuka `/`. **When** halaman selesai dimuat pada desktop `1280px` dan mobile `360px`. **Then** halaman tampil tanpa redirect login, menampilkan 3 aturan SLA (`H-5`, `H-7`, `H-10`, respon ACC maks. 12 jam kerja), serta tautan aktif ke `/request`, `/status`, dan `/pr/login`. | Tinggi | Manual UI |
| **TC-02** | `F2` Panduan & Checklist Brief | Ketersediaan panduan kelengkapan brief saat pengajuan | **Given** pemohon berada di halaman `/request`. **When** pemohon melihat bagian panduan/checklist brief sebelum mengisi form. **Then** seluruh elemen wajib (format media, dimensi, copywriting final, pengingat izin Google Drive `Anyone with the link - Viewer`, dan patokan SLA) terlihat jelas tanpa berpindah tab. | Sedang | Manual UI |
| **TC-03** | `F2` & `F3` Submit Valid & Storage | Pengajuan request desain baru tersimpan dengan ID tiket stabil | **Given** pemohon membuka `/request` tanpa login. **When** pemohon mengisi seluruh field wajib (divisi, nama, nomor WA, email valid, judul, format media, dimensi, copywriting final, URL Drive aset `https://`, dan deadline) lalu menekan tombol Kirim. **Then** sistem mengembalikan HTTP `201`, menyimpan tiket ke master storage (`F3`), menerbitkan ID tiket `REQ-YYYYMM-NNN` yang immutable terhadap sortir, menetapkan status awal `Menunggu ACC`, dan menampilkan konfirmasi ID tiket. | Tinggi | Auto + UI |
| **TC-04** | `F2` Validasi Kosong | Penolakan submit bila field wajib kosong | **Given** pemohon berada di `/request`. **When** pemohon mengosongkan salah satu atau beberapa field wajib (`title`, `division`, `requesterName`, `requesterContact`, `deadlineAt`) lalu menekan Kirim. **Then** `validateCreateRequest` mengembalikan `ok: false` (HTTP `400`), form tidak mengirim tiket baru ke master data, dan pesan kesalahan tampil di dekat field terkait. | Tinggi | Auto + UI |
| **TC-05** | `F2` Validasi Copywriting & Email | Penolakan copywriting terlalu pendek dan format email tidak valid | **Given** pemohon mengisi form di `/request`. **When** pemohon memasukkan `copywriting` kurang dari ambang minimum (mis. `"Halo"`) dan `requesterEmail` tidak valid (mis. `"bukan-email"`), lalu submit. **Then** validasi gagal (`ok: false`), pesan error spesifik muncul untuk email dan kelengkapan copywriting, serta data tidak tersimpan. | Tinggi | Auto + UI |
| **TC-06** | `F2` Validasi URL Aset | Penolakan URL aset non-HTTPS dan penerimaan field aset kosong (opsional) | **Given** pemohon mengisi form `/request` dengan data wajib lengkap. **When** pemohon mengisi `assetDriveUrl` dengan protokol `http://` (mis. `http://example.com/aset`) lalu submit. **Then** validasi menolak payload (`ok: false`). Sebaliknya, bila `assetDriveUrl` diisi tautan `https://` valid atau dikosongkan sesuai kontrak opsional, submit diterima. | Tinggi | Auto |
| **TC-07** | `F2` & `F3` Integrasi GForm | Tombol opsional "Buka GForm Asli" mengikuti variabel lingkungan | **Given** variabel `NEXT_PUBLIC_GFORM_URL` diisi URL Google Form aktif (atau dikosongkan pada mode default). **When** pemohon membuka `/request`. **Then** saat env terisi, tautan alternatif GForm tampil dan terbuka di tab baru (`rel="noopener noreferrer"`); saat env kosong, tidak ada tautan rusak atau error runtime. | Rendah | Manual UI |
| **TC-08** | `F7` Privasi API Publik | Sensor penuh nomor WA & email pada antrean publik | **Given** master data berisi tiket dengan `requesterContact` dan `requesterEmail` terisi (seperti 14 tiket di `seed.json`). **When** pengguna anonim mengakses `/status` atau memanggil API publik (atau `sanitizePublicRequest`). **Then** payload JSON dan DOM tidak mengandung key/nilai `requesterContact` maupun `requesterEmail` pada seluruh baris (`"requesterContact" in item === false`), sedangkan `ticketId`, `title`, `division`, `status`, `prNotes`, `picDesigner`, dan `gdriveResultUrl` tetap tersedia. | Kritis (S1) | Auto + API |
| **TC-09** | `F7` Cek Status & Unduh Hasil | Pemohon mengecek progres tiket selesai tanpa login | **Given** tiket `REQ-202612-001` berstatus `Selesai` dengan `gdriveResultUrl` valid. **When** pengguna anonim membuka `/status` dan mencari `REQ-202612-001`. **Then** kartu/baris tiket menampilkan status `Selesai`, catatan PR, PIC desainer, dan tombol tautan langsung ke Google Drive hasil desain tanpa menampilkan kontak pribadi pemohon. | Tinggi | Manual UI |
| **TC-10** | `F7` & `F8` Pencarian & Filter | Pencarian berdasarkan ID tiket, judul, divisi, dan status | **Given** halaman `/status` atau dashboard `/pr` memuat 14 tiket dummy. **When** pengguna mengetik `"Hackathon"` di kolom pencarian, lalu mengubah filter status ke `Diproses` dan divisi ke `Marketing & Sponsorship`. **Then** hanya tiket `REQ-202612-006` yang tampil; ketika filter direset, seluruh 14 tiket tampil kembali. | Sedang | Manual UI |
| **TC-11** | `Auth` Proteksi Halaman PR | Pemblokiran akses dashboard internal bagi pengguna anonim | **Given** pengguna belum login (tidak memiliki cookie sesi PR). **When** pengguna membuka langsung rute dashboard internal (`/pr` atau `/pr/dashboard`) di browser. **Then** pengguna diarahkan ke `/pr/login` dan tidak dapat melihat data kontak pemohon maupun kontrol ubah status. | Kritis (S1) | API + UI |
| **TC-12** | `Auth` Proteksi API Mutasi | Penolakan HTTP `401` untuk API internal tanpa sesi valid | **Given** klien mengirim request tanpa cookie sesi atau dengan token sesi yang dimodifikasi (tampered). **When** klien memanggil `PATCH /api/requests/REQ-202612-012`, `GET /api/notifications`, atau endpoint ekspor `.xlsx`. **Then** `verifySessionToken` mengembalikan `null`, seluruh endpoint terproteksi menolak dengan status HTTP `401`, dan data master tidak berubah. | Kritis (S1) | Auto + API |
| **TC-13** | `Auth` Login & Logout PR | Login menggunakan kode akses maupun email/password dan logout bersih | **Given** anggota PR membuka `/pr/login`. **When** pengguna masuk menggunakan `accessCode: "PR-CLUSTER1-2026"` (uji pertama) atau `email: "pr@reqpr.local"` + `password: "PR-Cluster1-2026"` (uji kedua), lalu menekan tombol Keluar di navbar internal PR. **Then** kedua metode login berhasil menerbitkan signed HMAC cookie dan membuka dashboard PR; login dengan kredensial salah ditolak; setelah logout, akses ulang kembali meminta login. | Tinggi | Auto + UI |
| **TC-14** | `F4` & `F8` Dashboard PR & Badge Deadline | Tampilan tabel antrean lengkap beserta penanda urgensi tenggat & filter | **Given** staf PR sudah login di dashboard internal PR. **When** dashboard selesai memuat data `seed.json`. **Then** seluruh tiket tampil lengkap termasuk kontak WA pemohon untuk kebutuhan koordinasi internal, badge urgensi (`Lewat X hari`, `Deadline Hari Ini`, `Mendesak`, `H-5`, `Terselesaikan`) tampil konsisten dengan `getDeadlineBadge`, dan kombinasi filter status/divisi/PIC bekerja akurat. | Tinggi | Manual UI |
| **TC-15** | `F5` Validasi Revisi Brief Gagal | Penolakan perubahan ke `Perlu Revisi Brief` tanpa alasan memadai | **Given** staf PR memilih tiket berstatus `Menunggu ACC` (mis. `REQ-202612-012` dengan `prNotes: ""`). **When** staf mencoba menyimpan status `Perlu Revisi Brief` dengan catatan kosong atau kurang dari 10 karakter (mis. `"Kurang"`). **Then** `validateUpdateRequest` mengembalikan `ok: false` (HTTP `400`), status tiket tidak berubah, dan pesan error meminta alasan revisi minimal 10 karakter. | Tinggi | Auto + UI |
| **TC-16** | `F5` Validasi Revisi Brief Sukses | Perubahan ke `Perlu Revisi Brief` dengan catatan jelas | **Given** staf PR memilih tiket `REQ-202612-012`. **When** staf memilih status `Perlu Revisi Brief` dan mengisi `prNotes` >= 10 karakter (mis. `"Aset logo belum beresolusi tinggi dan tautan Drive masih terkunci."`), lalu simpan. **Then** sistem menyimpan status baru, memperbarui `updatedAt`, menampilkan catatan pada dashboard PR maupun `/status`, dan tidak memicu notifikasi ACC/Selesai. | Tinggi | Auto + UI |
| **TC-17** | `F5` & `F9` ACC & Notifikasi Email | Perubahan status ke `Diterima (ACC)` mengisi `acceptedAt` & log email | **Given** tiket baru berstatus `Menunggu ACC` dengan `acceptedAt: null`. **When** staf PR menetapkan PIC desainer (mis. `"Raka Mahendra"`) dan mengubah status menjadi `Diterima (ACC)`. **Then** field `acceptedAt` terisi stempel waktu ISO valid, `picDesigner` tersimpan, dan satu entri baru `EmailNotificationLog` berstatus `triggerStatus: "Diterima (ACC)"` tercatat pada `listNotifications()` / `email-outbox.json`. | Tinggi | Auto + API |
| **TC-18** | `F6` Validasi URL GDrive Gagal | Penolakan status `Selesai` bila link hasil bukan Google Drive HTTPS | **Given** staf PR mengubah tiket `Diproses` menuju `Selesai`. **When** staf memasukkan `gdriveResultUrl` berupa string kosong `""`, URL non-Drive (`https://example.com/poster.png`), atau HTTP tidak aman (`http://drive.google.com/file/d/123/view`). **Then** `isValidGoogleDriveUrl` mengembalikan `false`, `validateUpdateRequest` menolak perubahan (`ok: false`, HTTP `400`), dan tiket tetap pada status sebelumnya. | Tinggi | Auto + UI |
| **TC-19** | `F6` & `F9` Selesai & Notifikasi GDrive | Perubahan ke `Selesai` dengan link Google Drive valid memicu `completedAt` & email | **Given** tiket sedang berstatus `Diproses`. **When** staf PR mengisi `gdriveResultUrl` valid (`https://drive.google.com/drive/folders/...` atau `https://docs.google.com/...`) dan mengubah status ke `Selesai`. **Then** field `completedAt` terisi stempel waktu valid, `gdriveResultUrl` tersimpan, dan log email `F9` dengan `triggerStatus: "Selesai"` memuat tautan Google Drive hasil desain. | Tinggi | Auto + API |
| **TC-20** | `F10` Perhitungan KPI Bulanan | Akurasi metrik median triage, kelengkapan GDrive, on-time rate, dan breakdown | **Given** kumpulan tiket dengan selisih `submittedAt -> acceptedAt`, status selesai, validitas `gdriveResultUrl`, dan `completedAt <= deadlineAt` yang diketahui. **When** `computeMonthlyStats` dipanggil atau panel KPI PR dibuka. **Then** `medianTriageHours`, `triageWithinTargetPct` (<= 12 jam), `completedWithValidGdrivePct`, `onTimeCompletionRatePct`, serta agregasi `byDivision` dan `byPic` cocok dengan perhitungan manual. | Tinggi | Auto + UI |
| **TC-21** | `F8` Ekspor Workbook `.xlsx` | Keutuhan buffer dan 3 sheet wajib pada file ekspor Excel | **Given** staf PR sudah login dan memiliki data tiket serta log email. **When** staf menekan tombol Unduh Master `.xlsx` (`buildMasterWorkbookBuffer`). **Then** file `.xlsx` terunduh tanpa korup, dapat dibaca ulang oleh `XLSX.read`, dan memuat tepat 3 sheet bernama `Responses_Master`, `Rekap_KPI_Bulanan`, serta `Email_Log` dengan baris data lengkap. | Tinggi | Auto + UI |
| **TC-22** | State UI `Loading` & `Empty` | Tampilan skeleton saat memuat dan empty state saat hasil nihil | **Given** pengguna berada di `/status` atau `/pr`. **When** koneksi diperlambat (DevTools Slow 3G) saat inisialisasi halaman, lalu setelah tampil pengguna mengetik kata kunci yang tidak cocok dengan tiket mana pun (mis. `"ZZZ-TIDAK-ADA-999"`). **Then** komponen skeleton tampil rapi selama request berjalan (tanpa layout shift parah), dan empty state tampil dengan pesan jelas beserta tombol reset filter. | Sedang | Manual UI |
| **TC-23** | State UI `Error` & Recovery | Penanganan kegagalan jaringan atau respons API 500 | **Given** pengguna membuka `/status` atau `/pr`. **When** endpoint `/api/requests` diblokir atau dikembalikan error `500` lewat DevTools Network override. **Then** halaman menampilkan komponen `ErrorState` berbahasa Indonesia yang informatif beserta tombol Coba Lagi; saat koneksi dipulihkan dan tombol ditekan, data termuat normal. | Sedang | Manual UI |
| **TC-24** | Responsivitas Mobile `360px` & Target Sentuh | Verifikasi layout sempit dan ukuran tombol `>= 40px` | **Given** browser disetel ke viewport `360 x 800 px` (Chrome DevTools & Safari iOS). **When** penguji menelusuri `/`, `/request`, `/status`, `/pr/login`, dan `/pr`. **Then** tidak ada overflow horizontal (`document.documentElement.scrollWidth <= 360`), seluruh tombol utama dan input memiliki tinggi terukur `>= 40px`, dan form `/request` dapat diselesaikan memakai satu tangan. | Tinggi | Manual UI |
| **TC-25** | Aksesibilitas WCAG 2.2 AA & Lintas Browser | Kontras warna `>= 4.5:1`, fokus keyboard, dan konsistensi 4 browser | **Given** halaman `/`, `/request`, `/status`, dan `/pr` dibuka pada Chrome, Safari, Edge, dan Firefox (2 rilis terakhir). **When** penguji menjalankan audit kontras, menavigasi seluruh form dan filter hanya memakai keyboard (`Tab`/`Enter`), serta mengaktifkan preferensi `prefers-reduced-motion: reduce`. **Then** seluruh teks dan 5 badge status mencapai kontras `>= 4.5:1`, cincin fokus `#1D4ED8` terlihat jelas di setiap elemen aktif, dan animasi berhenti saat reduced motion aktif. | Tinggi | Manual UI |

---

## 6. Format Laporan Eksekusi Uji

Setiap sesi regresi sebelum rilis atau demo mencatat ringkasan berikut pada log rilis:

```text
Tanggal Uji     : YYYY-MM-DD
Penguji         : Marissa Davina Cahyono / Daniel Christofer
Commit / Cabang : <hash-git>
Automated Test  : npm test (X/X passed) | npm run typecheck (0 errors)
Manual Matrix   : TC-01 s.d. TC-25 (X Pass / Y Fail / Z Blocked)
Browser Diuji   : Chrome v__, Safari v__, Edge v__, Firefox v__
Temuan S1/S2    : Tidak ada / [Daftar ID Bug]
Keputusan       : Layak Rilis / Tunda Perbaikan
```
