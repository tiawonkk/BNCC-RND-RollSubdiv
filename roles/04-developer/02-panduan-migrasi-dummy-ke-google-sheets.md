# Panduan Migrasi Penyimpanan Dummy ke Google Sheets API — ReqPR - WEB

- **Role:** Backend Developer (Sesi 04)
- **PIC:** Venedicta Pheeby S.
- **Target Transisi:** `REQPR_DATA_MODE=dummy` (JSON/XLSX lokal) → `REQPR_DATA_MODE=google_sheets` (Google Sheets API v4)

---

## 1. Tujuan & Prinsip Zero-Disruption Migration

Saat tahap pengembangan dan pengujian awal (MVP), ReqPR - WEB berjalan dalam mode `dummy` yang menyimpan runtime master di `web/data/reqpr-master.json` dan outbox notifikasi di `web/data/email-outbox.json`. Ketika organisasi siap memakai Google Sheets bersama Tim PR (termasuk sinkronisasi dari Google Form eksisting), migrasi dilakukan **hanya di layer adapter (`web/src/lib/sheets-adapter.ts` & `web/src/lib/store.ts`)** tanpa mengubah kontrak API maupun komponen frontend.

---

## 2. Prasyarat Google Cloud & Spreadsheet

### Langkah 1 — Aktifkan Google Sheets API & Buat Service Account
1. Buka [Google Cloud Console](https://console.cloud.google.com/) lalu pilih atau buat project organisasi (mis. `reqpr-web-prod`).
2. Masuk ke **APIs & Services → Library**, cari **Google Sheets API**, lalu klik **Enable**.
3. Masuk ke **IAM & Admin → Service Accounts**, buat akun baru (mis. `reqpr-sheets-writer@<project-id>.iam.gserviceaccount.com`).
4. Pada tab **Keys** milik Service Account tersebut, klik **Add Key → Create new key → JSON** dan simpan file JSON di tempat aman (**jangan pernah commit file JSON ke Git**).
5. Catat dua nilai penting dari file JSON:
   - `client_email` → `GOOGLE_SERVICE_ACCOUNT_EMAIL`
   - `private_key` → `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY`

### Langkah 2 — Siapkan Master Google Spreadsheet (3 Tab)
Cara paling cepat dan bebas salah ketik header:
1. Login ke Dashboard Tim PR pada mode `dummy`, lalu unduh file master melalui endpoint `GET /api/export/xlsx`.
2. Unggah file `reqpr-master-YYYY-MM-DD.xlsx` ke Google Drive organisasi, lalu buka dengan **Google Sheets** dan pilih **File → Save as Google Sheets**.
3. Pastikan spreadsheet hasil konversi memiliki 3 tab tepat berikut:
   - `Responses_Master` (data utama 20 kolom `A:T`)
   - `Rekap_KPI_Bulanan` (opsional untuk rekap spreadsheet)
   - `Email_Log` (log notifikasi F9)
4. Salin **Spreadsheet ID** dari URL:
   `https://docs.google.com/spreadsheets/d/<GOOGLE_SHEETS_SPREADSHEET_ID>/edit`
5. Klik tombol **Share** pada spreadsheet, masukkan email `GOOGLE_SERVICE_ACCOUNT_EMAIL`, lalu beri izin **Editor**.

---

## 3. Pemetaan Kolom Baku (`Responses_Master` — `A:T`)

Urutan kolom wajib identik dengan `SHEETS_MASTER_COLUMNS` pada `web/src/lib/sheets-adapter.ts` agar deserialisasi baris bersifat deterministik:

| Kolom | Header Sheet | Field `DesignRequest` | Tipe / Catatan |
| :---: | :--- | :--- | :--- |
| `A` | `Ticket_ID` | `ticketId` | Kunci utama (`REQ-YYYYMM-NNN`), stabil terhadap sorting |
| `B` | `Tanggal_Masuk` | `submittedAt` | ISO-8601 UTC |
| `C` | `Divisi` | `division` | String |
| `D` | `Nama_Pemohon` | `requesterName` | String |
| `E` | `Kontak_Pemohon` | `requesterContact` | Privat (disensor di API publik) |
| `F` | `Email_Pemohon` | `requesterEmail` | Privat (disensor di API publik) |
| `G` | `Judul_Desain` | `title` | String (min. 5 karakter) |
| `H` | `Format_Media` | `mediaFormat` | Enum `MEDIA_FORMATS` |
| `I` | `Ukuran_Spesifikasi` | `dimensionsNote` | String |
| `J` | `Copywriting` | `copywriting` | String (min. 15 karakter) |
| `K` | `Link_Aset_Referensi` | `assetDriveUrl` | URL `https://` opsional |
| `L` | `Deadline` | `deadlineAt` | Format `YYYY-MM-DD` |
| `M` | `Status` | `status` | Enum 5 status baku (`REQUEST_STATUSES`) |
| `N` | `Catatan_PR` | `prNotes` | Wajib >= 10 karakter saat `Perlu Revisi Brief` |
| `O` | `PIC_Desainer` | `picDesigner` | String (kosong jika belum ditugaskan) |
| `P` | `Waktu_ACC` | `acceptedAt` | ISO-8601 UTC atau string kosong (`null`) |
| `Q` | `Waktu_Selesai` | `completedAt` | ISO-8601 UTC atau string kosong (`null`) |
| `R` | `Terakhir_Diperbarui` | `updatedAt` | ISO-8601 UTC |
| `S` | `Link_GDrive_Hasil` | `gdriveResultUrl` | Wajib URL `drive.google.com`/`docs.google.com` saat `Selesai` |
| `T` | `Kanal_Sumber` | `sourceChannel` | `"ReqPR - WEB"` atau `"GForm Terintegrasi"` |

---

## 4. Konfigurasi Environment Variables (`.env.local` / Production)

Salin dari `web/.env.example` dan isi seluruh nilai produksi:

```env
REQPR_DATA_MODE=google_sheets

# Ganti kredensial & secret dummy sebelum go-live!
REQPR_PR_ACCESS_CODE=<kode-akses-kuat-tim-pr>
REQPR_PR_EMAIL=pr@organisasi.id
REQPR_PR_PASSWORD=<kata-sandi-kuat-tim-pr>
REQPR_SESSION_SECRET=<minimal-32-byte-hex-acak>

# Opsional: Link Google Form asli jika dipakai paralel
NEXT_PUBLIC_GFORM_URL=https://forms.gle/xxxxxxxx

# Kredensial Google Sheets API v4
GOOGLE_SHEETS_SPREADSHEET_ID=1AbCdEfGhIjKlMnOpQrStUvWxYz
GOOGLE_SERVICE_ACCOUNT_EMAIL=reqpr-sheets-writer@reqpr-web-prod.iam.gserviceaccount.com
GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIEv...\n-----END PRIVATE KEY-----\n"
GOOGLE_SHEETS_TAB_NAME=Responses_Master
```

> **Catatan Escaping Private Key:** Pada Vercel/Docker/`.env.local`, pertahankan literal `\n` dalam satu baris diapit tanda kutip ganda. Fungsi `readSheetsMasterConfig()` pada `web/src/lib/sheets-adapter.ts` otomatis mengonversi `\\n` menjadi newline (`\n`).

---

## 5. Implementasi Kode Adapter Live

### Langkah 1 — Instal Paket Resmi Google APIs
```bash
cd web
npm install googleapis
```

### Langkah 2 — Ganti Stub di `web/src/lib/sheets-adapter.ts`
Pola implementasi yang direkomendasikan menggunakan client `google.sheets({ version: "v4", auth })`:

```ts
import { google } from "googleapis";
import type { DesignRequest, MediaFormat, RequestStatus } from "@/types/reqpr";
import { readSheetsMasterConfig, SHEETS_MASTER_COLUMNS } from "./sheets-adapter";

function getSheetsClient() {
  const config = readSheetsMasterConfig();
  if (!config.isConfigured) {
    throw new Error(
      `Konfigurasi Google Sheets belum lengkap: ${config.missingEnvVars.join(", ")}`
    );
  }
  const auth = new google.auth.JWT({
    email: config.serviceAccountEmail,
    key: config.serviceAccountPrivateKey,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
  return {
    config,
    sheets: google.sheets({ version: "v4", auth }),
  };
}

function rowToDesignRequest(row: string[]): DesignRequest {
  const col = (index: number) => (row[index] ?? "").trim();
  return {
    ticketId: col(0),
    submittedAt: col(1),
    division: col(2),
    requesterName: col(3),
    requesterContact: col(4),
    requesterEmail: col(5),
    title: col(6),
    mediaFormat: col(7) as MediaFormat,
    dimensionsNote: col(8),
    copywriting: col(9),
    assetDriveUrl: col(10),
    deadlineAt: col(11),
    status: (col(12) || "Menunggu ACC") as RequestStatus,
    prNotes: col(13),
    picDesigner: col(14),
    acceptedAt: col(15) || null,
    completedAt: col(16) || null,
    updatedAt: col(17) || col(1),
    gdriveResultUrl: col(18),
    sourceChannel:
      col(19) === "GForm Terintegrasi" ? "GForm Terintegrasi" : "ReqPR - WEB",
  };
}

function designRequestToRow(req: DesignRequest): string[] {
  return SHEETS_MASTER_COLUMNS.map((key) => {
    const val = req[key];
    return val === null || val === undefined ? "" : String(val);
  });
}
```

Operasi CRUD Google Sheets yang menggantikan pembacaan/penulisan JSON di `store.ts` saat `config.mode === "google_sheets"`:
1. **Read (`listRequests`):** Panggil `sheets.spreadsheets.values.get({ spreadsheetId, range: `${tabName}!A2:T` })`, filter baris dengan `ticketId` non-kosong, petakan via `rowToDesignRequest`, lalu biarkan `store.ts` menyortir dan meng-cache selama **10 detik** (`CACHE_TTL_MS`).
2. **Create (`createRequest`):** Panggil `sheets.spreadsheets.values.append({ spreadsheetId, range: `${tabName}!A:T`, valueInputOption: "RAW", insertDataOption: "INSERT_ROWS", requestBody: { values: [designRequestToRow(newRequest)] } })`.
   - Gunakan `valueInputOption: "RAW"` (bukan `"USER_ENTERED"`) untuk mencegah **Spreadsheet Formula Injection** jika pemohon menuliskan karakter `=`, `+`, `-`, atau `@` di kolom `title` / `copywriting`.
3. **Update (`updateRequest`):** Ambil kolom `A2:A` (`ticketId`), cari indeks baris `rowIndex` (`sheetRowNumber = idx + 2`), lalu panggil `sheets.spreadsheets.values.update({ spreadsheetId, range: `${tabName}!A${sheetRowNumber}:T${sheetRowNumber}`, valueInputOption: "RAW", requestBody: { values: [designRequestToRow(updated)] } })`.
4. **Outbox F9 (`Email_Log`):** Append setiap `EmailNotificationLog` baru ke tab `Email_Log!A:K` dengan mekanisme yang sama (dan opsional hubungkan dengan Resend/SMTP untuk mengubah `deliveryMode` dari `"DUMMY_LOG"` menjadi `"SMTP_READY"`).

---

## 6. Batasan Kuota, Keandalan & Rollback

### Batasan Kuota Google Sheets API v4
- Kuota default Google Sheets API: **300 request per menit per project** dan **60 read/write per menit per user (Service Account)**.
- In-memory TTL cache 10 detik pada `store.ts` membatasi maksimal **6 read/menit** untuk seluruh trafik portal publik saat beban normal, sehingga aman dari `HTTP 429 Too Many Requests`.
- Jika deployment berjalan multi-instance serverless (mis. Vercel), pertimbangkan menaikkan caching dengan HTTP `s-maxage=10` atau Vercel Runtime Cache untuk endpoint publik `GET /api/requests?scope=public`.

### Prosedur Rollback Darurat (< 1 Menit)
Jika terjadi gangguan API Google atau pencabutan kredensial Service Account:
1. Ubah environment variable `REQPR_DATA_MODE=dummy`.
2. Restart / redeploy aplikasi.
3. Seluruh endpoint otomatis kembali membaca `web/data/reqpr-master.json` (atau mengekspor cadangan terbaru dari Google Sheets ke format JSON/XLSX).

---

## 7. Checklist Verifikasi Pasca-Migrasi
- [ ] `readSheetsMasterConfig().isConfigured === true` dan `missingEnvVars.length === 0`.
- [ ] `GET /api/requests?scope=public` mengembalikan seluruh tiket dari tab `Responses_Master` **tanpa** kolom `requesterContact` dan `requesterEmail`.
- [ ] `POST /api/requests` menambahkan baris baru di bagian bawah tab `Responses_Master` dengan `ticketId` berformat `REQ-YYYYMM-NNN` dan `valueInputOption: "RAW"`.
- [ ] `PATCH /api/requests/[id]` memperbarui baris yang tepat meski urutan baris di Google Sheets disortir ulang secara manual (karena pencarian berbasis `Ticket_ID` kolom `A`, bukan nomor baris tetap).
- [ ] Perubahan status ke `Diterima (ACC)` atau `Selesai` menambah entri baru di tab `Email_Log`.
- [ ] `GET /api/export/xlsx` menghasilkan workbook 3 sheet yang identik dengan data live di Google Sheets.
