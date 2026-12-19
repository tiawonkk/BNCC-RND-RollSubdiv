# Arsitektur Backend & Kontrak API — ReqPR - WEB

- **Role:** Backend Developer (Sesi 04)
- **PIC:** Venedicta Pheeby S.
- **Stack:** Next.js 15 App Router (Node.js Runtime), TypeScript Strict Mode, `crypto` (HMAC-SHA256), SheetJS (`xlsx`)
- **Kontrak Fondasi:** `web/src/types/reqpr.ts`, `web/src/lib/constants.ts`, `web/data/seed.json`

---

## 1. Gambaran Arsitektur Backend

Backend **ReqPR - WEB** dibangun menggunakan Next.js 15 Route Handlers (`runtime = "nodejs"`, `dynamic = "force-dynamic"`) dengan pemisahan tanggung jawab berlapis agar aturan bisnis, privasi data publik (F7), autentikasi Tim PR, penyimpanan data, dan ekspor `.xlsx` dapat diuji secara independen serta siap dimigrasi ke Google Sheets API.

```mermaid
flowchart LR
    Portal["Portal Divisi (Publik)"] --> APIReq["/api/requests"]
    PR["Dashboard Tim PR"] --> APIAuth["/api/auth/*"]
    PR --> APIReq
    PR --> APIId["/api/requests/[id]"]
    PR --> APIStats["/api/stats"]
    PR --> APINotif["/api/notifications"]
    PR --> APIXlsx["/api/export/xlsx"]

    APIAuth --> AuthLib["lib/auth.ts (HMAC Cookie)"]
    APIReq --> ValLib["lib/validation.ts (F7 Sanitizer & Rules)"]
    APIId --> AuthLib
    APIId --> ValLib
    APIStats --> AuthLib
    APINotif --> AuthLib
    APIXlsx --> AuthLib

    APIReq --> StoreLib["lib/store.ts (10s TTL Cache + Write Queue)"]
    APIId --> StoreLib
    APIStats --> StoreLib
    APINotif --> StoreLib
    APIXlsx --> StoreLib
    APIXlsx --> XlsxLib["lib/xlsx-export.ts (3-Sheet Workbook)"]

    StoreLib --> Seed["web/data/seed.json (Auto-Seed)"]
    StoreLib --> MasterJson["web/data/reqpr-master.json"]
    StoreLib --> OutboxJson["web/data/email-outbox.json (F9 Log)"]
    StoreLib -. "REQPR_DATA_MODE=google_sheets" .-> SheetsLib["lib/sheets-adapter.ts"]
```

### Prinsip Desain Utama
1. **Enforce Privasi F7 di Layer Server:** Endpoint publik (`GET /api/requests` default `scope=public` dan `POST /api/requests`) selalu melewatkan setiap objek melalui `sanitizePublicRequest()`, yang membentuk objek baru tanpa properti `requesterContact` dan `requesterEmail`. Pencarian publik (`?q=`) juga tidak mengindeks kolom kontak/email sehingga PII tidak dapat ditebak via query.
2. **Validasi Transisi Status Deterministik:** Aturan wajib catatan revisi (`Perlu Revisi Brief` >= 10 karakter) dan tautan Google Drive final (`Selesai` harus `https://drive.google.com` atau `https://docs.google.com`) dievaluasi pada kombinasi nilai input terbaru + nilai eksisting (`input ?? existing`).
3. **Sesi Stateless Aman Tanpa Database Sesi:** Cookie `reqpr_pr_session` ditandatangani dengan HMAC-SHA256 (`crypto.createHmac`) dan diverifikasi menggunakan `crypto.timingSafeEqual` dengan masa berlaku 24 jam (`86400` detik).
4. **Caching Ringan & Konsistensi Tulis:** `listRequests()` menyimpan hasil terurut di memori dengan TTL `10.000 ms` untuk menekan I/O berulang (dan nantinya kuota Google Sheets API). Seluruh mutasi (`createRequest`, `updateRequest`) dijalankan secara serial lewat antrean tulis in-process (`enqueueWrite`) lalu langsung meng-invalidate cache.

---

## 2. Kontrak Modul Internal (`web/src/lib/`)

### 2.1 `web/src/lib/validation.ts`
| Fungsi Ekspor | Tanda Tangan & Kontrak Perilaku |
| :--- | :--- |
| `isValidGoogleDriveUrl` | `(url: string) => boolean` — Mengembalikan `true` hanya untuk URL `https://` valid tanpa spasi/kredensial dengan hostname persis `drive.google.com` atau `docs.google.com`. |
| `isValidHttpsUrl` | `(url: string) => boolean` — Helper validasi URL `https://` umum (dipakai untuk `assetDriveUrl` opsional). |
| `sanitizePublicRequest` | `(req: DesignRequest) => PublicDesignRequest` — Mengembalikan objek baru hasil destructuring tanpa properti `requesterContact` maupun `requesterEmail`. |
| `validateCreateRequest` | `(input: unknown) => { ok: true; data: CreateRequestInput } \| { ok: false; errors: Record<string, string> }` — Memvalidasi `division`, `requesterName`, `requesterContact`, `requesterEmail` (format email), `title` (min. 5 karakter), `mediaFormat` (anggota `MEDIA_FORMATS`), `dimensionsNote`, `copywriting` (min. 15 karakter), `deadlineAt` (`YYYY-MM-DD` valid secara kalender), dan `assetDriveUrl` (opsional, bila diisi wajib `https://`). |
| `validateUpdateRequest` | `(input: unknown, existing: DesignRequest) => { ok: true; data: UpdateRequestInput } \| { ok: false; errors: Record<string, string> }` — Memvalidasi `status` (anggota `REQUEST_STATUSES`), mewajibkan `prNotes` hasil akhir >= 10 karakter bila status target `Perlu Revisi Brief`, mewajibkan `gdriveResultUrl` hasil akhir lolos `isValidGoogleDriveUrl` bila status target `Selesai`, serta menolak `gdriveResultUrl` non-kosong yang tidak valid pada status apa pun. |

### 2.2 `web/src/lib/auth.ts`
| Ekspor | Kontrak Perilaku |
| :--- | :--- |
| `PR_SESSION_COOKIE_NAME` | Konstanta string `"reqpr_pr_session"`. |
| `PR_SESSION_MAX_AGE_SECONDS` | Konstanta `86400` (24 jam). |
| `verifyPrCredentials` | `(input: { accessCode?: string; email?: string; password?: string }) => PRSessionUser \| null` — Membandingkan `accessCode` terhadap `REQPR_PR_ACCESS_CODE \|\| DUMMY_PR_CREDENTIALS.accessCode` ATAU kombinasi `email` + `password` terhadap `REQPR_PR_EMAIL` dan `REQPR_PR_PASSWORD` menggunakan perbandingan constant-time (SHA-256 + `timingSafeEqual`). |
| `createSessionToken` | `(user: PRSessionUser) => string` — Membentuk token `<base64url(payload)>.<base64url(hmac_sha256)>` dengan `iat` dan `exp = iat + 86400`. |
| `verifySessionToken` | `(token: string \| undefined) => PRSessionUser \| null` — Memverifikasi integritas signature via `timingSafeEqual`, validitas skema payload, dan `exp > now`. |
| `getPrSessionFromCookies` | `() => Promise<PRSessionUser \| null>` — Membaca cookie via `await cookies()` dari `next/headers` (kompatibel Next.js 15) lalu memvalidasi token. |

### 2.3 `web/src/lib/store.ts`
| Ekspor | Kontrak Perilaku |
| :--- | :--- |
| `resolveDataDir` | `() => string` — Mendeteksi lokasi `data/seed.json` secara aman baik saat `cwd` di `web/` maupun root repo (mendukung override `REQPR_DATA_DIR`). |
| `resetStoreCache` | `() => void` — Mengosongkan cache in-memory `listRequests`. |
| `listRequests` | `(options?: { forceRefresh?: boolean }) => Promise<{ requests: DesignRequest[]; lastSyncedAt: string; cached: boolean; dataMode: "dummy" \| "google_sheets" }>` — Auto-seed `reqpr-master.json` dari `seed.json` jika belum ada, cache TTL 10 detik, terurut default berdasarkan `deadlineAt` ascending dengan tie-breaker `submittedAt` ascending lalu `ticketId` ascending. |
| `getRequestById` | `(ticketId: string) => Promise<DesignRequest \| null>` — Pencarian tiket langsung dari penyimpanan terbaru (case-insensitive pada `ticketId`). |
| `createRequest` | `(input: CreateRequestInput) => Promise<DesignRequest>` — Menghasilkan ID unik `REQ-YYYYMM-NNN` (increment dari urutan terbesar bulan berjalan), set `status: "Menunggu ACC"`, `sourceChannel: "ReqPR - WEB"`, `submittedAt`, `updatedAt`, persist ke `reqpr-master.json`, dan invalidate cache. |
| `updateRequest` | `(ticketId: string, input: UpdateRequestInput) => Promise<{ request: DesignRequest; notification: EmailNotificationLog \| null } \| null>` — Memperbarui field + `updatedAt`, mengisi `acceptedAt` pertama kali saat status menjadi `Diterima (ACC)`, mengisi `completedAt` saat status berubah ke `Selesai`, serta memicu **F9 Otomatis** (mencatat `EmailNotificationLog` ber-ID `MAIL-YYYYMM-NNN` dengan `deliveryMode: "DUMMY_LOG"` ke `email-outbox.json`) apabila status berubah menjadi `Diterima (ACC)` atau `Selesai`. |
| `listNotifications` | `() => Promise<EmailNotificationLog[]>` — Auto-seed `email-outbox.json` dari `seed.json` jika belum ada, mengembalikan log terurut `sentAt` descending. |
| `computeMonthlyStats` | `(requests, notificationsCount, dataMode?) => MonthlyStatsResponse` — Menghitung `statusCounts` (5 status), `webAdoptionRatePct` (target 95%), `medianTriageHours` (1 desimal, target <= 12 jam) & `triageWithinTargetPct`, `completedWithValidGdrivePct` (target 100%), `onTimeCompletionRatePct` (`completedAt <= YYYY-MM-DDT23:59:59.999Z`), `byDivision` (terurut `total` desc), dan `byPic` (terurut `totalCount` desc; tiket tanpa PIC dikelompokkan sebagai `"Belum Ditugaskan"`). |

### 2.4 `web/src/lib/sheets-adapter.ts` & `web/src/lib/xlsx-export.ts`
- `sheets-adapter.ts`: Mengekspor `SheetsBridgeConfig`, `SHEETS_MASTER_COLUMNS`, `readSheetsMasterConfig()`, serta stub fungsi migrasi Google Sheets API v4.
- `xlsx-export.ts`: Mengekspor `buildMasterWorkbookBuffer(requests, stats, notifications): Buffer` yang menghasilkan workbook `.xlsx` valid 3 sheet: `Responses_Master`, `Rekap_KPI_Bulanan`, dan `Email_Log`.

---

## 3. Kontrak REST API (`web/src/app/api/`)

### Ringkasan Endpoint
| Method | Endpoint | Akses | Fungsi Utama |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Publik | Autentikasi Tim PR (accessCode atau email+password) & set cookie sesi |
| `POST` | `/api/auth/logout` | Publik | Menghapus cookie sesi Tim PR |
| `GET` | `/api/auth/me` | Publik | Mengecek status sesi Tim PR saat ini |
| `GET` | `/api/requests` | Publik (`scope=public`) / Tim PR (`scope=pr`) | Daftar antrean terfilter & terurut `deadlineAt` asc |
| `POST` | `/api/requests` | Publik | Mengajukan permintaan desain baru + cetak `ticketId` |
| `GET` | `/api/requests/[id]` | Tim PR (`401` jika unauth) | Detail penuh 1 tiket (termasuk kontak & email pemohon) |
| `PATCH` | `/api/requests/[id]` | Tim PR (`401` jika unauth) | Update status, PIC, catatan PR, link GDrive + trigger F9 |
| `GET` | `/api/stats` | Tim PR (`401` jika unauth) | Rekap KPI bulanan, distribusi status, divisi, dan PIC |
| `GET` | `/api/notifications` | Tim PR (`401` jika unauth) | Riwayat outbox notifikasi email otomatis F9 |
| `GET` | `/api/export/xlsx` | Tim PR (`401` jika unauth) | Unduh workbook `.xlsx` 3 sheet |

---

### 3.1 Autentikasi Tim PR

#### `POST /api/auth/login`
- **Request Body (pilih salah satu mode):**
  ```json
  { "accessCode": "PR-CLUSTER1-2026" }
  ```
  atau
  ```json
  { "email": "pr@reqpr.local", "password": "PR-Cluster1-2026" }
  ```
- **Response `200 OK`** + header `Set-Cookie: reqpr_pr_session=<token>; HttpOnly; SameSite=Lax; Path=/; Max-Age=86400`:
  ```json
  {
    "user": {
      "authenticated": true,
      "name": "Koordinator Tim PR",
      "email": "pr@reqpr.local",
      "role": "Tim PR"
    }
  }
  ```
- **Response Error:** `400 Bad Request` (JSON tidak valid) | `401 Unauthorized` (kredensial salah).

#### `POST /api/auth/logout`
- **Response `200 OK`** + menghapus cookie `reqpr_pr_session` (`Max-Age=0`):
  ```json
  { "ok": true }
  ```

#### `GET /api/auth/me`
- **Response `200 OK`:**
  ```json
  {
    "authenticated": true,
    "user": {
      "authenticated": true,
      "name": "Koordinator Tim PR",
      "email": "pr@reqpr.local",
      "role": "Tim PR"
    }
  }
  ```
  Jika belum login: `{ "authenticated": false, "user": null }`.

---

### 3.2 Manajemen Permintaan Desain

#### `GET /api/requests`
- **Query Parameters:**
  - `scope`: `"public"` (default) atau `"pr"` (wajib login; mengembalikan `401` jika tidak ada sesi valid).
  - `q`: Kata kunci pencarian bebas (case-insensitive). Pada `scope=public` hanya mencari pada kolom publik; pada `scope=pr` juga mencakup `requesterContact`, `requesterEmail`, dan `prNotes`.
  - `division`: Filter nama divisi (exact case-insensitive; abaikan jika kosong/`all`/`semua`).
  - `status`: Filter salah satu dari 5 status baku.
  - `pic`: Filter nama PIC desainer (mendukung `"unassigned"` / `"Belum Ditugaskan"` untuk tiket tanpa PIC).
  - `deadline`: `"urgent"` (tiket belum `Selesai` dengan tenggat <= 3 hari dari hari ini, termasuk yang lewat) atau `"week"` (tiket belum `Selesai` dengan tenggat <= 7 hari).
  - `refresh`: `"1"` atau `"true"` untuk mem-bypass cache TTL 10 detik.
  - `simulateError`: `"1"` atau `"true"` untuk simulasi error state frontend -> mengembalikan `503 Service Unavailable` `{ "error": "Simulasi gangguan sinkronisasi XLSX Master." }`.
- **Response `200 OK`:**
  ```json
  {
    "data": [ "...PublicDesignRequest[] atau DesignRequest[]..." ],
    "total": 14,
    "scope": "public",
    "lastSyncedAt": "2026-12-19T14:00:00.000Z",
    "cached": false,
    "dataMode": "dummy",
    "meta": {
      "total": 14,
      "totalAll": 14,
      "scope": "public",
      "lastSyncedAt": "2026-12-19T14:00:00.000Z",
      "cached": false,
      "dataMode": "dummy"
    }
  }
  ```

#### `POST /api/requests`
- **Request Body:** Sesuai `CreateRequestInput`.
  ```json
  {
    "division": "Event & Activation",
    "requesterName": "Budi Santoso",
    "requesterContact": "0812-3456-7890",
    "requesterEmail": "budi@org.local",
    "title": "Poster Webinar Cloud Architecture",
    "mediaFormat": "Poster Acara (A3 / 4:5)",
    "dimensionsNote": "A3 300 DPI + 1080x1350px",
    "copywriting": "Webinar Cloud Architecture 2027 | Daftar gratis di s.id/cloud27",
    "assetDriveUrl": "https://drive.google.com/drive/folders/1AssetRef",
    "deadlineAt": "2026-12-28"
  }
  ```
- **Response `201 Created`:**
  ```json
  {
    "data": { "...PublicDesignRequest (tanpa kontak/email)..." },
    "ticketId": "REQ-202612-015"
  }
  ```
- **Response `400 Bad Request`:**
  ```json
  {
    "error": "Validasi formulir brief gagal. Periksa kolom yang ditandai.",
    "errors": {
      "title": "Judul permintaan desain minimal 5 karakter.",
      "requesterEmail": "Format alamat email pemohon tidak valid."
    }
  }
  ```

#### `GET /api/requests/[id]` (Khusus Tim PR)
- **Response `200 OK`:** `{ "data": DesignRequest }`
- **Response Error:** `401 Unauthorized` | `404 Not Found`.

#### `PATCH /api/requests/[id]` (Khusus Tim PR)
- **Request Body (`UpdateRequestInput`):**
  ```json
  {
    "status": "Selesai",
    "picDesigner": "Raka Mahendra",
    "prNotes": "Desain final lolos review dan siap dipublikasikan.",
    "gdriveResultUrl": "https://drive.google.com/drive/folders/1FinalOutput"
  }
  ```
- **Response `200 OK`:**
  ```json
  {
    "data": { "...DesignRequest terbaru..." },
    "notificationTriggered": {
      "id": "MAIL-202612-007",
      "ticketId": "REQ-202612-012",
      "triggerStatus": "Selesai",
      "deliveryMode": "DUMMY_LOG",
      "..." : "..."
    }
  }
  ```
  `notificationTriggered` bernilai `null` jika status tidak berubah ke `"Diterima (ACC)"` atau `"Selesai"`.
- **Response Error:** `401 Unauthorized` | `404 Not Found` | `400 Bad Request` (`{ error, errors }`).

---

### 3.3 Statistik, Notifikasi F9, dan Ekspor XLSX

#### `GET /api/stats` (Khusus Tim PR)
- Mendukung query `?refresh=1`.
- **Response `200 OK`:** Objek `MonthlyStatsResponse` penuh (`generatedAt`, `dataMode`, `totalRequests`, `statusCounts`, `kpi`, `byDivision`, `byPic`, `recentNotificationsCount`).
- **Response Error:** `401 Unauthorized`.

#### `GET /api/notifications` (Khusus Tim PR)
- **Response `200 OK`:**
  ```json
  {
    "data": [ "...EmailNotificationLog[] terurut sentAt DESC..." ],
    "total": 6
  }
  ```
- **Response Error:** `401 Unauthorized`.

#### `GET /api/export/xlsx` (Khusus Tim PR)
- **Response `200 OK`:** Binary `.xlsx` (`application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`) dengan header `Content-Disposition: attachment; filename="reqpr-master-YYYY-MM-DD.xlsx"` dan `Cache-Control: no-store`.
- Berisi 3 worksheet: `Responses_Master`, `Rekap_KPI_Bulanan`, dan `Email_Log`.
- **Response Error:** `401 Unauthorized`.

---

## 4. Ringkasan Guardrails & Keamanan
1. **Proteksi Cookie:** `HttpOnly`, `SameSite=Lax`, `Path=/`, `Max-Age=86400`, dan `Secure` otomatis aktif saat request menggunakan HTTPS (`nextUrl.protocol === "https:"` atau `x-forwarded-proto: https`).
2. **Validasi Domain Ketat:** `isValidGoogleDriveUrl` memakai parser `new URL()` (bukan sekadar `.includes("drive.google.com")`) sehingga domain palsu seperti `https://drive.google.com.evil.com` atau protokol `http://` otomatis ditolak.
3. **Resiliensi Next.js 15:** Seluruh dynamic route (`[id]`) melakukan `await context.params`, dan pembacaan cookie memakai `await cookies()`.
