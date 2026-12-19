import type { CreateRequestInput, DesignRequest, UpdateRequestInput } from "@/types/reqpr";

export interface SheetsBridgeConfig {
  mode: "dummy" | "google_sheets";
  spreadsheetId: string;
  serviceAccountEmail: string;
  serviceAccountPrivateKey: string;
  tabName: string;
  isConfigured: boolean;
  missingEnvVars: string[];
}

/**
 * Pemetaan kolom standar pada tab `Responses_Master` di Google Sheets
 * agar sinkron 1-ke-1 dengan ekspor `.xlsx` dan skema `DesignRequest`.
 */
export const SHEETS_MASTER_COLUMNS = [
  "ticketId",
  "submittedAt",
  "division",
  "requesterName",
  "requesterContact",
  "requesterEmail",
  "title",
  "mediaFormat",
  "dimensionsNote",
  "copywriting",
  "assetDriveUrl",
  "deadlineAt",
  "status",
  "prNotes",
  "picDesigner",
  "acceptedAt",
  "completedAt",
  "updatedAt",
  "gdriveResultUrl",
  "sourceChannel",
] as const;

/**
 * Membaca konfigurasi Google Sheets API dari environment variables.
 * Ketika `REQPR_DATA_MODE=google_sheets`, pastikan seluruh kredensial Service Account terisi.
 */
export function readSheetsMasterConfig(): SheetsBridgeConfig {
  const mode: "dummy" | "google_sheets" =
    process.env.REQPR_DATA_MODE === "google_sheets" ? "google_sheets" : "dummy";

  const spreadsheetId = (process.env.GOOGLE_SHEETS_SPREADSHEET_ID || "").trim();
  const serviceAccountEmail = (
    process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || ""
  ).trim();
  const rawPrivateKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY || "";
  const serviceAccountPrivateKey = rawPrivateKey
    .replace(/\\n/g, "\n")
    .trim();
  const tabName = (
    process.env.GOOGLE_SHEETS_TAB_NAME || "Responses_Master"
  ).trim();

  const missingEnvVars: string[] = [];
  if (!spreadsheetId) missingEnvVars.push("GOOGLE_SHEETS_SPREADSHEET_ID");
  if (!serviceAccountEmail) missingEnvVars.push("GOOGLE_SERVICE_ACCOUNT_EMAIL");
  if (!serviceAccountPrivateKey) {
    missingEnvVars.push("GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY");
  }

  return {
    mode,
    spreadsheetId,
    serviceAccountEmail,
    serviceAccountPrivateKey,
    tabName,
    isConfigured: missingEnvVars.length === 0,
    missingEnvVars,
  };
}

/**
 * Stub pembacaan data dari Google Sheets API v4 (untuk aktivasi pasca-migrasi).
 *
 * Cara mengaktifkan ketika `REQPR_DATA_MODE=google_sheets`:
 * 1. Instal dependensi resmi: `npm install googleapis` (atau gunakan JWT RS256 + fetch REST API v4).
 * 2. Buat klien autentikasi Service Account:
 *    ```ts
 *    const auth = new google.auth.JWT({
 *      email: config.serviceAccountEmail,
 *      key: config.serviceAccountPrivateKey,
 *      scopes: ["https://www.googleapis.com/auth/spreadsheets"],
 *    });
 *    const sheets = google.sheets({ version: "v4", auth });
 *    ```
 * 3. Ambil seluruh baris dari `${config.tabName}!A2:T` via `sheets.spreadsheets.values.get(...)`
 *    lalu petakan setiap baris sesuai urutan `SHEETS_MASTER_COLUMNS` menjadi `DesignRequest`.
 * 4. Untuk mutasi (`createRequest` -> `spreadsheets.values.append`, `updateRequest` -> cari baris
 *    berdasarkan kolom A `ticketId` lalu panggil `spreadsheets.values.update` pada rentang baris tersebut).
 */
export async function fetchRequestsFromSheetsStub(): Promise<DesignRequest[]> {
  const config = readSheetsMasterConfig();
  if (!config.isConfigured) {
    throw new Error(
      `Konfigurasi Google Sheets belum lengkap. Variabel yang belum diisi: ${config.missingEnvVars.join(", ")}`
    );
  }
  throw new Error(
    `Adapter live Google Sheets API untuk spreadsheet '${config.spreadsheetId}' (tab '${config.tabName}') siap diaktifkan; ikuti panduan migrasi pada roles/04-developer/02-panduan-migrasi-dummy-ke-google-sheets.md.`
  );
}

/**
 * Stub penambahan baris baru ke Google Sheets (`spreadsheets.values.append`).
 */
export async function appendRequestToSheetsStub(
  _input: CreateRequestInput & { ticketId: string }
): Promise<DesignRequest> {
  const config = readSheetsMasterConfig();
  throw new Error(
    `Adapter append Google Sheets (${config.tabName}) belum diaktifkan pada mode '${config.mode}'.`
  );
}

/**
 * Stub pembaruan baris berdasarkan `ticketId` pada Google Sheets (`spreadsheets.values.update`).
 */
export async function updateRequestInSheetsStub(
  _ticketId: string,
  _input: UpdateRequestInput
): Promise<DesignRequest | null> {
  const config = readSheetsMasterConfig();
  throw new Error(
    `Adapter update Google Sheets (${config.tabName}) belum diaktifkan pada mode '${config.mode}'.`
  );
}
