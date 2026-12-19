import crypto from "crypto";
import fs from "fs";
import fsPromises from "fs/promises";
import path from "path";
import { REQUEST_STATUSES } from "@/lib/constants";
import { buildManageUrl, sendReqPrEmail } from "@/lib/mailer";
import { readSheetsMasterConfig } from "@/lib/sheets-adapter";
import { isValidGoogleDriveUrl } from "@/lib/validation";
import type {
  CreateRequestInput,
  DesignRequest,
  DivisionStat,
  EmailNotificationLog,
  EmailTriggerStatus,
  MasterDatabase,
  MonthlyStatsResponse,
  PicWorkloadStat,
  RequesterUpdateInput,
  RequestStatus,
  UpdateRequestInput,
} from "@/types/reqpr";

const SELF_SERVICE_EDITABLE_STATUSES = new Set<RequestStatus>([
  "Menunggu ACC",
  "Perlu Revisi Brief",
]);

function generateDeterministicSeedToken(ticketId: string): string {
  return crypto
    .createHmac("sha256", "reqpr-seed-token")
    .update(ticketId)
    .digest("hex")
    .slice(0, 24);
}

function ensureRequestEditToken(req: DesignRequest): DesignRequest {
  if (req.editToken && req.editToken.trim().length > 0) {
    return req;
  }
  return {
    ...req,
    editToken: generateDeterministicSeedToken(req.ticketId),
  };
}

function stripEditToken(req: DesignRequest): Omit<DesignRequest, "editToken"> {
  const { editToken: _editToken, ...safe } = req;
  return safe;
}

const CACHE_TTL_MS = 10_000;
const MASTER_FILE_NAME = "reqpr-master.json";
const OUTBOX_FILE_NAME = "email-outbox.json";
const SEED_FILE_NAME = "seed.json";

interface SeedFileSchema {
  schemaVersion: string;
  lastSyncedAt: string;
  requests: DesignRequest[];
  notifications: EmailNotificationLog[];
}

interface OutboxDatabase {
  schemaVersion: string;
  lastUpdatedAt: string;
  notifications: EmailNotificationLog[];
}

interface RequestsCacheEntry {
  requests: DesignRequest[];
  lastSyncedAt: string;
  cachedAt: number;
  dataDir: string;
}

let requestsCache: RequestsCacheEntry | null = null;
let writeQueue: Promise<unknown> = Promise.resolve();

function enqueueWrite<T>(task: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(task, task);
  writeQueue = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

/**
 * Menentukan direktori data secara aman baik saat process.cwd() berada di `web/`
 * maupun di root repositori (serta mendukung override REQPR_DATA_DIR untuk isolasi).
 */
export function resolveDataDir(): string {
  if (process.env.REQPR_DATA_DIR) {
    return path.resolve(process.env.REQPR_DATA_DIR);
  }
  const directData = path.resolve(process.cwd(), "data");
  if (fs.existsSync(path.join(directData, SEED_FILE_NAME))) {
    return directData;
  }
  const nestedWebData = path.resolve(process.cwd(), "web", "data");
  if (fs.existsSync(path.join(nestedWebData, SEED_FILE_NAME))) {
    return nestedWebData;
  }
  return directData;
}

function resolveSeedPath(dataDir: string): string {
  const localSeed = path.join(dataDir, SEED_FILE_NAME);
  if (fs.existsSync(localSeed)) {
    return localSeed;
  }
  const directSeed = path.resolve(process.cwd(), "data", SEED_FILE_NAME);
  if (fs.existsSync(directSeed)) {
    return directSeed;
  }
  return path.resolve(process.cwd(), "web", "data", SEED_FILE_NAME);
}

function getDataMode(): "dummy" | "google_sheets" {
  return readSheetsMasterConfig().mode;
}

async function readSeedData(dataDir: string): Promise<SeedFileSchema> {
  const seedPath = resolveSeedPath(dataDir);
  const raw = await fsPromises.readFile(seedPath, "utf8");
  const parsed = JSON.parse(raw) as Partial<SeedFileSchema>;
  const nowIso = new Date().toISOString();
  return {
    schemaVersion: parsed.schemaVersion || "1.0.0",
    lastSyncedAt: parsed.lastSyncedAt || nowIso,
    requests: Array.isArray(parsed.requests) ? parsed.requests : [],
    notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
  };
}

async function writeJsonFile(filePath: string, data: unknown): Promise<void> {
  await fsPromises.mkdir(path.dirname(filePath), { recursive: true });
  const serialized = JSON.stringify(data, null, 2) + "\n";
  await fsPromises.writeFile(filePath, serialized, "utf8");
}

async function ensureMasterDb(dataDir: string): Promise<MasterDatabase> {
  const masterPath = path.join(dataDir, MASTER_FILE_NAME);
  try {
    const raw = await fsPromises.readFile(masterPath, "utf8");
    const parsed = JSON.parse(raw) as Partial<MasterDatabase>;
    const normalizedRequests = Array.isArray(parsed.requests)
      ? parsed.requests.map(ensureRequestEditToken)
      : [];
    return {
      schemaVersion: parsed.schemaVersion || "1.0.0",
      lastSyncedAt: parsed.lastSyncedAt || new Date().toISOString(),
      requests: normalizedRequests,
    };
  } catch (error) {
    const code = (error as NodeJS.ErrnoException | null)?.code;
    if (code !== "ENOENT") {
      throw error;
    }
    const seed = await readSeedData(dataDir);
    const initialDb: MasterDatabase = {
      schemaVersion: seed.schemaVersion,
      lastSyncedAt: seed.lastSyncedAt,
      requests: seed.requests.map(ensureRequestEditToken),
    };
    await writeJsonFile(masterPath, initialDb);
    return initialDb;
  }
}

async function ensureOutboxDb(dataDir: string): Promise<OutboxDatabase> {
  const outboxPath = path.join(dataDir, OUTBOX_FILE_NAME);
  try {
    const raw = await fsPromises.readFile(outboxPath, "utf8");
    const parsed = JSON.parse(raw) as Partial<OutboxDatabase> | EmailNotificationLog[];
    if (Array.isArray(parsed)) {
      return {
        schemaVersion: "1.0.0",
        lastUpdatedAt: new Date().toISOString(),
        notifications: parsed,
      };
    }
    return {
      schemaVersion: parsed.schemaVersion || "1.0.0",
      lastUpdatedAt: parsed.lastUpdatedAt || new Date().toISOString(),
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
    };
  } catch (error) {
    const code = (error as NodeJS.ErrnoException | null)?.code;
    if (code !== "ENOENT") {
      throw error;
    }
    const seed = await readSeedData(dataDir);
    const initialOutbox: OutboxDatabase = {
      schemaVersion: seed.schemaVersion,
      lastUpdatedAt: seed.lastSyncedAt,
      notifications: seed.notifications,
    };
    await writeJsonFile(outboxPath, initialOutbox);
    return initialOutbox;
  }
}

function sortRequestsByDeadline(requests: DesignRequest[]): DesignRequest[] {
  return [...requests].sort((a, b) => {
    const deadlineA = a.deadlineAt || "9999-12-31";
    const deadlineB = b.deadlineAt || "9999-12-31";
    const deadlineCmp = deadlineA.localeCompare(deadlineB);
    if (deadlineCmp !== 0) {
      return deadlineCmp;
    }

    const subA = Date.parse(a.submittedAt);
    const subB = Date.parse(b.submittedAt);
    if (!Number.isNaN(subA) && !Number.isNaN(subB) && subA !== subB) {
      return subA - subB;
    }

    const subStrCmp = a.submittedAt.localeCompare(b.submittedAt);
    if (subStrCmp !== 0) {
      return subStrCmp;
    }

    return a.ticketId.localeCompare(b.ticketId);
  });
}

function generateMonthlySequentialId(
  prefixBase: "REQ" | "MAIL",
  existingIds: string[],
  now: Date
): string {
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  const prefix = `${prefixBase}-${year}${month}-`;

  let maxSeq = 0;
  for (const id of existingIds) {
    if (!id.startsWith(prefix)) {
      continue;
    }
    const suffix = id.slice(prefix.length);
    const parsed = Number.parseInt(suffix, 10);
    if (Number.isFinite(parsed) && parsed > maxSeq) {
      maxSeq = parsed;
    }
  }

  return `${prefix}${String(maxSeq + 1).padStart(3, "0")}`;
}

function roundOneDecimal(value: number): number {
  return Math.round(value * 10) / 10;
}

export function resetStoreCache(): void {
  requestsCache = null;
}

export async function listRequests(options?: {
  forceRefresh?: boolean;
}): Promise<{
  requests: DesignRequest[];
  lastSyncedAt: string;
  cached: boolean;
  dataMode: "dummy" | "google_sheets";
}> {
  const dataDir = resolveDataDir();
  const dataMode = getDataMode();
  const nowMs = Date.now();

  if (
    !options?.forceRefresh &&
    requestsCache &&
    requestsCache.dataDir === dataDir &&
    nowMs - requestsCache.cachedAt < CACHE_TTL_MS
  ) {
    return {
      requests: requestsCache.requests.map((item) => ({ ...item })),
      lastSyncedAt: requestsCache.lastSyncedAt,
      cached: true,
      dataMode,
    };
  }

  const db = await ensureMasterDb(dataDir);
  const sorted = sortRequestsByDeadline(db.requests);

  requestsCache = {
    requests: sorted,
    lastSyncedAt: db.lastSyncedAt,
    cachedAt: nowMs,
    dataDir,
  };

  return {
    requests: sorted.map((item) => ({ ...item })),
    lastSyncedAt: db.lastSyncedAt,
    cached: false,
    dataMode,
  };
}

export async function getRequestById(
  ticketId: string
): Promise<DesignRequest | null> {
  const normalized = ticketId.trim().toLowerCase();
  if (!normalized) {
    return null;
  }
  const dataDir = resolveDataDir();
  const db = await ensureMasterDb(dataDir);
  const found = db.requests.find(
    (item) => item.ticketId.trim().toLowerCase() === normalized
  );
  return found ? { ...found } : null;
}

async function sendAndLogEmail(params: {
  dataDir: string;
  now: Date;
  nowIso: string;
  request: DesignRequest;
  triggerStatus: EmailTriggerStatus;
  subject: string;
  bodyPreview: string;
  manageUrl?: string;
  gdriveResultUrl?: string;
  prNotes?: string;
}): Promise<EmailNotificationLog> {
  const sendResult = await sendReqPrEmail({
    to: params.request.requesterEmail,
    recipientName: params.request.requesterName,
    ticketId: params.request.ticketId,
    division: params.request.division,
    title: params.request.title,
    triggerStatus: params.triggerStatus,
    subject: params.subject,
    bodyText: params.bodyPreview,
    manageUrl: params.manageUrl,
    gdriveResultUrl: params.gdriveResultUrl,
    prNotes: params.prNotes,
  });

  const outbox = await ensureOutboxDb(params.dataDir);
  const mailId = generateMonthlySequentialId(
    "MAIL",
    outbox.notifications.map((item) => item.id),
    params.now
  );

  const notification: EmailNotificationLog = {
    id: mailId,
    ticketId: params.request.ticketId,
    recipientName: params.request.requesterName,
    recipientEmail: params.request.requesterEmail,
    division: params.request.division,
    title: params.request.title,
    triggerStatus: params.triggerStatus,
    subject: params.subject,
    bodyPreview: params.bodyPreview,
    ...(params.manageUrl ? { manageUrl: params.manageUrl } : {}),
    sentAt: params.nowIso,
    deliveryMode: sendResult.deliveryMode,
  };

  const nextOutbox: OutboxDatabase = {
    schemaVersion: outbox.schemaVersion,
    lastUpdatedAt: params.nowIso,
    notifications: [...outbox.notifications, notification],
  };

  await writeJsonFile(path.join(params.dataDir, OUTBOX_FILE_NAME), nextOutbox);
  return notification;
}

export async function createRequestWithEmail(
  input: CreateRequestInput
): Promise<{
  request: DesignRequest;
  notification: EmailNotificationLog;
  manageUrl: string;
  emailDeliveryMode: EmailNotificationLog["deliveryMode"];
}> {
  return enqueueWrite(async () => {
    const dataDir = resolveDataDir();
    const db = await ensureMasterDb(dataDir);
    const now = new Date();
    const nowIso = now.toISOString();

    const ticketId = generateMonthlySequentialId(
      "REQ",
      db.requests.map((item) => item.ticketId),
      now
    );
    const editToken = crypto.randomBytes(12).toString("hex");

    const newRequest: DesignRequest = {
      ticketId,
      editToken,
      submittedAt: nowIso,
      division: input.division.trim(),
      requesterName: input.requesterName.trim(),
      requesterContact: input.requesterContact.trim(),
      requesterEmail: input.requesterEmail.trim(),
      title: input.title.trim(),
      mediaFormat: input.mediaFormat,
      dimensionsNote: input.dimensionsNote.trim(),
      copywriting: input.copywriting.trim(),
      assetDriveUrl: (input.assetDriveUrl ?? "").trim(),
      deadlineAt: input.deadlineAt.trim(),
      status: "Menunggu ACC",
      prNotes: "",
      picDesigner: "",
      acceptedAt: null,
      completedAt: null,
      updatedAt: nowIso,
      gdriveResultUrl: "",
      sourceChannel: "ReqPR - WEB",
    };

    const nextDb: MasterDatabase = {
      schemaVersion: db.schemaVersion,
      lastSyncedAt: nowIso,
      requests: [...db.requests, newRequest],
    };

    await writeJsonFile(path.join(dataDir, MASTER_FILE_NAME), nextDb);
    resetStoreCache();

    const manageUrl = buildManageUrl(ticketId, editToken);
    const notification = await sendAndLogEmail({
      dataDir,
      now,
      nowIso,
      request: newRequest,
      triggerStatus: "Request Masuk",
      subject: `[ReqPR - WEB] Konfirmasi Request Masuk: ${ticketId}`,
      bodyPreview: `Halo ${newRequest.requesterName}, permintaan desain '${newRequest.title}' (${ticketId}) telah diterima di antrean ReqPR - WEB. Simpan tautan rahasia berikut untuk mengedit atau membatalkan brief sebelum di-ACC: ${manageUrl}`,
      manageUrl,
    });

    return {
      request: { ...newRequest },
      notification,
      manageUrl,
      emailDeliveryMode: notification.deliveryMode,
    };
  });
}

export async function createRequest(
  input: CreateRequestInput
): Promise<DesignRequest> {
  const { request } = await createRequestWithEmail(input);
  return request;
}

export async function updateRequest(
  ticketId: string,
  input: UpdateRequestInput
): Promise<{
  request: DesignRequest;
  notification: EmailNotificationLog | null;
} | null> {
  return enqueueWrite(async () => {
    const normalized = ticketId.trim().toLowerCase();
    const dataDir = resolveDataDir();
    const db = await ensureMasterDb(dataDir);

    const targetIndex = db.requests.findIndex(
      (item) => item.ticketId.trim().toLowerCase() === normalized
    );
    if (targetIndex === -1) {
      return null;
    }

    const existing = ensureRequestEditToken(db.requests[targetIndex]);
    const previousStatus = existing.status;
    const now = new Date();
    const nowIso = now.toISOString();

    const nextStatus = input.status ?? existing.status;
    const nextPrNotes =
      input.prNotes !== undefined ? input.prNotes.trim() : existing.prNotes;
    const nextPicDesigner =
      input.picDesigner !== undefined
        ? input.picDesigner.trim()
        : existing.picDesigner;
    const nextGdriveResultUrl =
      input.gdriveResultUrl !== undefined
        ? input.gdriveResultUrl.trim()
        : existing.gdriveResultUrl;

    let acceptedAt = existing.acceptedAt;
    if (nextStatus === "Diterima (ACC)" && acceptedAt === null) {
      acceptedAt = nowIso;
    }

    let completedAt = existing.completedAt;
    if (
      nextStatus === "Selesai" &&
      (previousStatus !== "Selesai" || completedAt === null)
    ) {
      completedAt = nowIso;
    }

    const updated: DesignRequest = {
      ...existing,
      status: nextStatus,
      prNotes: nextPrNotes,
      picDesigner: nextPicDesigner,
      gdriveResultUrl: nextGdriveResultUrl,
      acceptedAt,
      completedAt,
      updatedAt: nowIso,
    };

    const updatedRequests = [...db.requests];
    updatedRequests[targetIndex] = updated;

    const nextDb: MasterDatabase = {
      schemaVersion: db.schemaVersion,
      lastSyncedAt: nowIso,
      requests: updatedRequests,
    };

    await writeJsonFile(path.join(dataDir, MASTER_FILE_NAME), nextDb);
    resetStoreCache();

    let notification: EmailNotificationLog | null = null;
    if (nextStatus !== previousStatus) {
      if (nextStatus === "Diterima (ACC)") {
        notification = await sendAndLogEmail({
          dataDir,
          now,
          nowIso,
          request: updated,
          triggerStatus: "Diterima (ACC)",
          subject: `[ReqPR - WEB] Request Diterima (ACC): ${updated.ticketId}`,
          bodyPreview: `Halo ${updated.requesterName}, permintaan desain '${updated.title}' telah Diterima (ACC) oleh tim PR dan masuk antrean produksi.${
            updated.picDesigner ? ` PIC Desainer: ${updated.picDesigner}.` : ""
          }`,
          prNotes: updated.prNotes || undefined,
        });
      } else if (nextStatus === "Perlu Revisi Brief") {
        const manageUrl = buildManageUrl(updated.ticketId, updated.editToken!);
        notification = await sendAndLogEmail({
          dataDir,
          now,
          nowIso,
          request: updated,
          triggerStatus: "Perlu Revisi Brief",
          subject: `[ReqPR - WEB] Perlu Revisi Brief: ${updated.ticketId}`,
          bodyPreview: `Halo ${updated.requesterName}, permintaan desain '${updated.title}' memerlukan revisi brief. Catatan PR: ${updated.prNotes}. Silakan perbaiki brief melalui tautan berikut: ${manageUrl}`,
          manageUrl,
          prNotes: updated.prNotes,
        });
      } else if (nextStatus === "Selesai") {
        notification = await sendAndLogEmail({
          dataDir,
          now,
          nowIso,
          request: updated,
          triggerStatus: "Selesai",
          subject: `[ReqPR - WEB] Desain Selesai: ${updated.ticketId}`,
          bodyPreview: `Halo ${updated.requesterName}, permintaan desain '${updated.title}' telah Selesai. Unduh file final di Google Drive: ${updated.gdriveResultUrl}`,
          gdriveResultUrl: updated.gdriveResultUrl,
          prNotes: updated.prNotes || undefined,
        });
      }
    }

    return {
      request: { ...updated },
      notification,
    };
  });
}

export function verifyEditToken(
  request: DesignRequest,
  token: string | null | undefined
): boolean {
  if (!token || typeof token !== "string") {
    return false;
  }
  const normalizedToken = token.trim();
  const expectedToken = ensureRequestEditToken(request).editToken;
  if (!normalizedToken || !expectedToken) {
    return false;
  }
  const providedBuf = Buffer.from(normalizedToken, "utf8");
  const expectedBuf = Buffer.from(expectedToken, "utf8");
  if (providedBuf.length !== expectedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(providedBuf, expectedBuf);
}

export async function getRequestForOwner(
  ticketId: string,
  token: string
): Promise<
  | { ok: true; request: Omit<DesignRequest, "editToken"> }
  | { ok: false; code: 404 | 403; error: string }
> {
  const existing = await getRequestById(ticketId);
  if (!existing) {
    return {
      ok: false,
      code: 404,
      error: `Tiket '${ticketId}' tidak ditemukan.`,
    };
  }
  if (!verifyEditToken(existing, token)) {
    return {
      ok: false,
      code: 403,
      error:
        "Token kelola mandiri tidak valid. Hanya pemohon dengan tautan rahasia yang dapat mengakses tiket ini.",
    };
  }
  return {
    ok: true,
    request: stripEditToken(existing),
  };
}

export async function updateRequestByRequester(
  ticketId: string,
  token: string,
  input: RequesterUpdateInput
): Promise<
  | {
      ok: true;
      request: Omit<DesignRequest, "editToken">;
      resubmittedFromRevision: boolean;
    }
  | { ok: false; code: 404 | 403 | 409; error: string }
> {
  return enqueueWrite(async () => {
    const normalized = ticketId.trim().toLowerCase();
    const dataDir = resolveDataDir();
    const db = await ensureMasterDb(dataDir);

    const targetIndex = db.requests.findIndex(
      (item) => item.ticketId.trim().toLowerCase() === normalized
    );
    if (targetIndex === -1) {
      return {
        ok: false,
        code: 404,
        error: `Tiket '${ticketId}' tidak ditemukan.`,
      };
    }

    const existing = ensureRequestEditToken(db.requests[targetIndex]);
    if (!verifyEditToken(existing, token)) {
      return {
        ok: false,
        code: 403,
        error:
          "Token kelola mandiri tidak valid. Anda tidak memiliki izin untuk mengedit tiket ini.",
      };
    }

    if (!SELF_SERVICE_EDITABLE_STATUSES.has(existing.status)) {
      return {
        ok: false,
        code: 409,
        error: `Tiket dengan status '${existing.status}' tidak dapat diubah lagi oleh pemohon karena sudah masuk tahap produksi PR.`,
      };
    }

    const nowIso = new Date().toISOString();
    const resubmittedFromRevision = existing.status === "Perlu Revisi Brief";
    const nextStatus: RequestStatus = resubmittedFromRevision
      ? "Menunggu ACC"
      : existing.status;

    const updated: DesignRequest = {
      ...existing,
      division:
        input.division !== undefined ? input.division.trim() : existing.division,
      requesterName:
        input.requesterName !== undefined
          ? input.requesterName.trim()
          : existing.requesterName,
      requesterContact:
        input.requesterContact !== undefined
          ? input.requesterContact.trim()
          : existing.requesterContact,
      title: input.title !== undefined ? input.title.trim() : existing.title,
      mediaFormat:
        input.mediaFormat !== undefined ? input.mediaFormat : existing.mediaFormat,
      dimensionsNote:
        input.dimensionsNote !== undefined
          ? input.dimensionsNote.trim()
          : existing.dimensionsNote,
      copywriting:
        input.copywriting !== undefined
          ? input.copywriting.trim()
          : existing.copywriting,
      assetDriveUrl:
        input.assetDriveUrl !== undefined
          ? input.assetDriveUrl.trim()
          : existing.assetDriveUrl,
      deadlineAt:
        input.deadlineAt !== undefined
          ? input.deadlineAt.trim()
          : existing.deadlineAt,
      status: nextStatus,
      updatedAt: nowIso,
    };

    const updatedRequests = [...db.requests];
    updatedRequests[targetIndex] = updated;

    const nextDb: MasterDatabase = {
      schemaVersion: db.schemaVersion,
      lastSyncedAt: nowIso,
      requests: updatedRequests,
    };

    await writeJsonFile(path.join(dataDir, MASTER_FILE_NAME), nextDb);
    resetStoreCache();

    return {
      ok: true,
      request: stripEditToken(updated),
      resubmittedFromRevision,
    };
  });
}

export async function deleteRequestByRequester(
  ticketId: string,
  token: string
): Promise<
  | { ok: true; ticketId: string }
  | { ok: false; code: 404 | 403 | 409; error: string }
> {
  return enqueueWrite(async () => {
    const normalized = ticketId.trim().toLowerCase();
    const dataDir = resolveDataDir();
    const db = await ensureMasterDb(dataDir);

    const targetIndex = db.requests.findIndex(
      (item) => item.ticketId.trim().toLowerCase() === normalized
    );
    if (targetIndex === -1) {
      return {
        ok: false,
        code: 404,
        error: `Tiket '${ticketId}' tidak ditemukan.`,
      };
    }

    const existing = ensureRequestEditToken(db.requests[targetIndex]);
    if (!verifyEditToken(existing, token)) {
      return {
        ok: false,
        code: 403,
        error:
          "Token kelola mandiri tidak valid. Anda tidak memiliki izin untuk menghapus tiket ini.",
      };
    }

    if (!SELF_SERVICE_EDITABLE_STATUSES.has(existing.status)) {
      return {
        ok: false,
        code: 409,
        error: `Tiket dengan status '${existing.status}' tidak dapat dihapus atau dibatalkan lagi oleh pemohon.`,
      };
    }

    const nowIso = new Date().toISOString();
    const remainingRequests = db.requests.filter((_, idx) => idx !== targetIndex);

    const nextDb: MasterDatabase = {
      schemaVersion: db.schemaVersion,
      lastSyncedAt: nowIso,
      requests: remainingRequests,
    };

    await writeJsonFile(path.join(dataDir, MASTER_FILE_NAME), nextDb);
    resetStoreCache();

    return {
      ok: true,
      ticketId: existing.ticketId,
    };
  });
}

export async function requestMagicLink(
  ticketId: string,
  email: string
): Promise<
  | {
      ok: true;
      deliveryMode: "SMTP_SENT" | "DUMMY_LOG" | "SMTP_FAILED_FALLBACK";
      manageUrl: string;
      notification: EmailNotificationLog;
    }
  | { ok: false; code: 404 | 403; error: string }
> {
  return enqueueWrite(async () => {
    const normalizedId = ticketId.trim().toLowerCase();
    const dataDir = resolveDataDir();
    const db = await ensureMasterDb(dataDir);

    const existing = db.requests.find(
      (item) => item.ticketId.trim().toLowerCase() === normalizedId
    );
    if (!existing) {
      return {
        ok: false,
        code: 404,
        error: `Tiket '${ticketId}' tidak ditemukan.`,
      };
    }

    const enriched = ensureRequestEditToken(existing);
    if (
      email.trim().toLowerCase() !== enriched.requesterEmail.trim().toLowerCase()
    ) {
      return {
        ok: false,
        code: 403,
        error: "Email tidak cocok dengan data pemohon tiket ini.",
      };
    }

    const now = new Date();
    const nowIso = now.toISOString();
    const manageUrl = buildManageUrl(enriched.ticketId, enriched.editToken!);

    const notification = await sendAndLogEmail({
      dataDir,
      now,
      nowIso,
      request: enriched,
      triggerStatus: "Tautan Kelola",
      subject: `[ReqPR - WEB] Tautan Kelola Mandiri: ${enriched.ticketId}`,
      bodyPreview: `Halo ${enriched.requesterName}, berikut tautan rahasia untuk mengelola atau membatalkan brief '${enriched.title}' (${enriched.ticketId}): ${manageUrl}`,
      manageUrl,
    });

    return {
      ok: true,
      deliveryMode: notification.deliveryMode,
      manageUrl,
      notification,
    };
  });
}

export async function listNotifications(): Promise<EmailNotificationLog[]> {
  const dataDir = resolveDataDir();
  const outbox = await ensureOutboxDb(dataDir);
  return [...outbox.notifications]
    .sort((a, b) => {
      const timeA = Date.parse(a.sentAt);
      const timeB = Date.parse(b.sentAt);
      if (!Number.isNaN(timeA) && !Number.isNaN(timeB) && timeA !== timeB) {
        return timeB - timeA;
      }
      return b.id.localeCompare(a.id);
    })
    .map((item) => ({ ...item }));
}

export function computeMonthlyStats(
  requests: DesignRequest[],
  notificationsCount: number,
  dataMode: "dummy" | "google_sheets" = "dummy"
): MonthlyStatsResponse {
  const statusCounts = REQUEST_STATUSES.reduce<Record<RequestStatus, number>>(
    (acc, status) => {
      acc[status] = 0;
      return acc;
    },
    {} as Record<RequestStatus, number>
  );

  let adoptedCount = 0;
  const triageHoursList: number[] = [];
  let completedCount = 0;
  let completedWithValidGdriveCount = 0;
  let onTimeCompletedCount = 0;

  const divisionMap = new Map<string, DivisionStat>();
  const picMap = new Map<string, PicWorkloadStat>();

  for (const req of requests) {
    if (req.status in statusCounts) {
      statusCounts[req.status] += 1;
    }

    if (
      req.sourceChannel === "ReqPR - WEB" ||
      req.sourceChannel === "GForm Terintegrasi"
    ) {
      adoptedCount += 1;
    }

    if (req.acceptedAt) {
      const submittedMs = Date.parse(req.submittedAt);
      const acceptedMs = Date.parse(req.acceptedAt);
      if (!Number.isNaN(submittedMs) && !Number.isNaN(acceptedMs)) {
        const diffHours = Math.max(0, (acceptedMs - submittedMs) / (1000 * 60 * 60));
        triageHoursList.push(diffHours);
      }
    }

    const isCompleted = req.status === "Selesai";
    if (isCompleted) {
      completedCount += 1;
      if (isValidGoogleDriveUrl(req.gdriveResultUrl)) {
        completedWithValidGdriveCount += 1;
      }
      if (req.completedAt && req.deadlineAt) {
        const completedMs = Date.parse(req.completedAt);
        const deadlineEndMs = Date.parse(`${req.deadlineAt}T23:59:59.999Z`);
        if (
          !Number.isNaN(completedMs) &&
          !Number.isNaN(deadlineEndMs) &&
          completedMs <= deadlineEndMs
        ) {
          onTimeCompletedCount += 1;
        }
      }
    }

    const divKey = req.division.trim() || "Tidak Diketahui";
    const divStat = divisionMap.get(divKey) ?? {
      division: divKey,
      total: 0,
      completed: 0,
      inProgress: 0,
    };
    divStat.total += 1;
    if (isCompleted) {
      divStat.completed += 1;
    } else {
      divStat.inProgress += 1;
    }
    divisionMap.set(divKey, divStat);

    const picKey = req.picDesigner.trim() || "Belum Ditugaskan";
    const picStat = picMap.get(picKey) ?? {
      picDesigner: picKey,
      activeCount: 0,
      completedCount: 0,
      totalCount: 0,
    };
    picStat.totalCount += 1;
    if (isCompleted) {
      picStat.completedCount += 1;
    } else {
      picStat.activeCount += 1;
    }
    picMap.set(picKey, picStat);
  }

  const totalRequests = requests.length;
  const webAdoptionRatePct =
    totalRequests === 0 ? 0 : roundOneDecimal((adoptedCount / totalRequests) * 100);

  triageHoursList.sort((a, b) => a - b);
  let medianTriageHours = 0;
  if (triageHoursList.length > 0) {
    const mid = Math.floor(triageHoursList.length / 2);
    const rawMedian =
      triageHoursList.length % 2 === 0
        ? (triageHoursList[mid - 1] + triageHoursList[mid]) / 2
        : triageHoursList[mid];
    medianTriageHours = roundOneDecimal(rawMedian);
  }

  const triageWithinTargetCount = triageHoursList.filter((h) => h <= 12).length;
  const triageWithinTargetPct =
    triageHoursList.length === 0
      ? 0
      : roundOneDecimal((triageWithinTargetCount / triageHoursList.length) * 100);

  const completedWithValidGdrivePct =
    completedCount === 0
      ? 0
      : roundOneDecimal((completedWithValidGdriveCount / completedCount) * 100);

  const onTimeCompletionRatePct =
    completedCount === 0
      ? 0
      : roundOneDecimal((onTimeCompletedCount / completedCount) * 100);

  const byDivision = Array.from(divisionMap.values()).sort((a, b) => {
    if (b.total !== a.total) return b.total - a.total;
    return a.division.localeCompare(b.division);
  });

  const byPic = Array.from(picMap.values()).sort((a, b) => {
    if (b.totalCount !== a.totalCount) return b.totalCount - a.totalCount;
    return a.picDesigner.localeCompare(b.picDesigner);
  });

  return {
    generatedAt: new Date().toISOString(),
    dataMode,
    totalRequests,
    statusCounts,
    kpi: {
      webAdoptionRatePct,
      webAdoptionTargetPct: 95,
      medianTriageHours,
      triageTargetHours: 12,
      triageWithinTargetPct,
      completedWithValidGdrivePct,
      completedGdriveTargetPct: 100,
      onTimeCompletionRatePct,
      completedCount,
      onTimeCompletedCount,
    },
    byDivision,
    byPic,
    recentNotificationsCount: notificationsCount,
  };
}
