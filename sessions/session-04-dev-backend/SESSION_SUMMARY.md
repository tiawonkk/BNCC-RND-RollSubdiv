# Session 04 — Backend Developer (Core API, Validasi, Auth, Store & Ekspor XLSX)

- **Peran:** Backend Developer
- **PIC:** Venedicta Pheeby S.
- **Status:** Selesai & Terverifikasi (`tsc --noEmit` + pengujian fungsional seluruh modul & route handler)

---

## Deliverable yang Dihasilkan

### 1. Modul Core Backend (`web/src/lib/`)
| File | Ringkasan Tanggung Jawab & Kontrak Ekspor |
| :--- | :--- |
| `web/src/lib/validation.ts` | `isValidGoogleDriveUrl`, `isValidHttpsUrl`, `sanitizePublicRequest` (penghapusan penuh `requesterContact` & `requesterEmail` untuk privasi F7), `validateCreateRequest`, `validateUpdateRequest` (aturan wajib `prNotes >= 10` karakter pada `Perlu Revisi Brief`, URL Google Drive valid pada `Selesai`, serta penolakan URL Drive tidak valid pada status apa pun). |
| `web/src/lib/auth.ts` | `PR_SESSION_COOKIE_NAME` (`"reqpr_pr_session"`), `PR_SESSION_MAX_AGE_SECONDS` (`86400`), `verifyPrCredentials` (accessCode atau email+password dengan perbandingan constant-time), `createSessionToken` & `verifySessionToken` (HMAC-SHA256 + `timingSafeEqual` + base64url + expiry 24 jam), `getPrSessionFromCookies` (`await cookies()` Next.js 15). |
| `web/src/lib/store.ts` | `resolveDataDir`, `resetStoreCache`, `listRequests` (auto-seed dari `web/data/seed.json` ke `reqpr-master.json`, cache in-memory TTL 10 detik, urutan default `deadlineAt` ascending + tie-breaker `submittedAt` ascending), `getRequestById`, `createRequest` (generator `REQ-YYYYMM-NNN` increment bulanan + invalidasi cache), `updateRequest` (timestamp `acceptedAt`/`completedAt` + trigger **F9 Otomatis** ke `email-outbox.json` saat transisi ke `Diterima (ACC)` atau `Selesai`), `listNotifications` (`sentAt` descending), dan `computeMonthlyStats` (KPI lengkap, distribusi 5 status, per divisi, dan per PIC). |
| `web/src/lib/sheets-adapter.ts` | Interface `SheetsBridgeConfig`, pemetaan 20 kolom baku `SHEETS_MASTER_COLUMNS`, `readSheetsMasterConfig()`, serta stub adapter Google Sheets API v4 untuk transisi `REQPR_DATA_MODE=google_sheets`. |
| `web/src/lib/xlsx-export.ts` | `buildMasterWorkbookBuffer` — menghasilkan buffer `.xlsx` valid 3 sheet (`Responses_Master`, `Rekap_KPI_Bulanan`, `Email_Log`) menggunakan `xlsx`. |

### 2. Next.js 15 Route Handlers (`web/src/app/api/`)
- `web/src/app/api/auth/login/route.ts` (`POST`): validasi kredensial, set cookie `reqpr_pr_session` (`HttpOnly`, `SameSite=Lax`, `Path=/`, `Max-Age=86400`), return `{ user }`.
- `web/src/app/api/auth/logout/route.ts` (`POST`): clear cookie sesi, return `{ ok: true }`.
- `web/src/app/api/auth/me/route.ts` (`GET`): return `{ authenticated, user }`.
- `web/src/app/api/requests/route.ts` (`GET`, `POST`):
  - `GET`: dukungan `simulateError=1` (HTTP 503), `scope=public|pr` (`401` bila `scope=pr` tanpa sesi), filter `q`, `division`, `status`, `pic`, `deadline=urgent|week`, `refresh=1`, serta sanitasi wajib F7 pada `scope=public` (termasuk isolasi pencarian PII).
  - `POST`: validasi `validateCreateRequest`, simpan via `createRequest`, return HTTP `201` `{ data: sanitizePublicRequest(created), ticketId }`.
- `web/src/app/api/requests/[id]/route.ts` (`GET`, `PATCH`): Next.js 15 `await context.params`, proteksi sesi Tim PR (`401`), `404` bila tiket tidak ditemukan, validasi `validateUpdateRequest`, return `{ data, notificationTriggered }`.
- `web/src/app/api/stats/route.ts` (`GET`): khusus Tim PR (`401`), return `MonthlyStatsResponse`.
- `web/src/app/api/notifications/route.ts` (`GET`): khusus Tim PR (`401`), return `{ data, total }`.
- `web/src/app/api/export/xlsx/route.ts` (`GET`): khusus Tim PR (`401`), stream buffer `.xlsx` 3 sheet dengan header `Content-Disposition` attachment.

### 3. Dokumentasi Teknis (`roles/04-developer/`)
- `roles/04-developer/01-arsitektur-dan-kontrak-api.md`
- `roles/04-developer/02-panduan-migrasi-dummy-ke-google-sheets.md`

---

## Hasil Verifikasi Empiris
1. **TypeScript Strict Check:** `npm run typecheck` (`tsc --noEmit`) di `web/` lulus tanpa error (exit code `0`).
2. **Verifikasi Fungsional Backend (terisolasi pada data scratch dari `web/data/seed.json`):**
   - `isValidGoogleDriveUrl`, `validateCreateRequest`, `validateUpdateRequest`, dan `sanitizePublicRequest` lulus seluruh kasus valid/invalid dan edge-case transisi status.
   - `verifyPrCredentials`, `createSessionToken`, dan `verifySessionToken` lulus pengujian accessCode, email+password, dan penolakan token hasil manipulasi.
   - `listRequests` terkonfirmasi terurut `deadlineAt` ascending, cache hit TTL 10 detik, bypass via `forceRefresh`, dan invalidasi otomatis setelah `createRequest`/`updateRequest`.
   - `computeMonthlyStats` pada 14 tiket `seed.json`: total `14` (`Menunggu ACC: 3`, `Perlu Revisi Brief: 2`, `Diterima (ACC): 2`, `Diproses: 3`, `Selesai: 4`), `webAdoptionRatePct: 100%`, `medianTriageHours: 3.8` jam (`triageWithinTargetPct: 100%`), `completedWithValidGdrivePct: 100%`, `onTimeCompletionRatePct: 75%` (`3/4`).
   - Transisi status ke `Diterima (ACC)` dan `Selesai` terkonfirmasi menghasilkan `EmailNotificationLog` (`DUMMY_LOG`) di `email-outbox.json`, tanpa duplikasi saat memperbarui catatan pada status sama.
   - `buildMasterWorkbookBuffer` menghasilkan buffer `.xlsx` valid yang terbaca ulang dengan tepat 3 sheet (`Responses_Master`, `Rekap_KPI_Bulanan`, `Email_Log`).
   - Route handlers `GET/POST /api/requests`, `POST /api/auth/login`, dan `POST /api/auth/logout` terkonfirmasi mengembalikan status HTTP, sanitasi F7, simulasi `503`, dan atribut cookie sesuai kontrak.

---

## Catatan Handoff untuk Sesi Berikutnya
- **Sesi 05 (Frontend Portal Divisi):** Gunakan `GET /api/requests?scope=public` (dengan parameter opsional `q`, `division`, `status`, `deadline`, `refresh`, `simulateError`) dan `POST /api/requests`.
- **Sesi 06 (Frontend Dashboard Tim PR):** Gunakan `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`, `GET /api/requests?scope=pr`, `GET/PATCH /api/requests/[id]`, `GET /api/stats`, `GET /api/notifications`, dan `GET /api/export/xlsx`.
- **Sesi 07 (QA & Documentation):** Seluruh fungsi kontrak yang diekspor (`validation.ts`, `auth.ts`, `store.ts`, `sheets-adapter.ts`, `xlsx-export.ts`) siap diimpor langsung pada unit & integration test Vitest; gunakan env `REQPR_DATA_DIR` bila ingin mengisolasi direktori data uji per test suite.
