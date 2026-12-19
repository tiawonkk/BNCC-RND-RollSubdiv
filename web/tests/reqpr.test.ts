import fs from "fs";
import path from "path";
import * as XLSX from "xlsx";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  createSessionToken,
  verifyPrCredentials,
  verifySessionToken,
} from "@/lib/auth";
import { DUMMY_PR_CREDENTIALS } from "@/lib/constants";
import {
  computeMonthlyStats,
  createRequest,
  deleteRequestByRequester,
  getRequestById,
  getRequestForOwner,
  listNotifications,
  listRequests,
  requestMagicLink,
  resetStoreCache,
  updateRequest,
  updateRequestByRequester,
} from "@/lib/store";
import {
  isValidGoogleDriveUrl,
  sanitizePublicRequest,
  validateCreateRequest,
  validateRequesterUpdate,
  validateUpdateRequest,
} from "@/lib/validation";
import { buildMasterWorkbookBuffer } from "@/lib/xlsx-export";
import type {
  CreateRequestInput,
  DesignRequest,
  EmailNotificationLog,
} from "@/types/reqpr";

interface SeedPayload {
  schemaVersion: string;
  lastSyncedAt: string;
  requests: DesignRequest[];
  notifications: EmailNotificationLog[];
}

function resolveSeedDir(): string {
  const directData = path.resolve(process.cwd(), "data");
  if (fs.existsSync(path.join(directData, "seed.json"))) {
    return directData;
  }
  return path.resolve(process.cwd(), "web", "data");
}

function resolveRuntimeDataDir(): string {
  if (process.env.REQPR_DATA_DIR) {
    return path.resolve(process.env.REQPR_DATA_DIR);
  }
  return resolveSeedDir();
}

function loadSeedData(): SeedPayload {
  const seedPath = path.join(resolveSeedDir(), "seed.json");
  const raw = fs.readFileSync(seedPath, "utf8");
  return JSON.parse(raw) as SeedPayload;
}

function buildValidCreatePayload(
  overrides: Partial<CreateRequestInput> = {}
): CreateRequestInput {
  return {
    division: "Research & Development (RnD)",
    requesterName: "Bagas Adi Nugroho",
    requesterContact: "0813-9022-4410",
    requesterEmail: "bagas.rnd@org.local",
    title: "Poster Seminar Evaluasi Produk Digital 2026",
    mediaFormat: "Poster Acara (A3 / 4:5)",
    dimensionsNote: "A3 cetak 300 DPI + IG Feed 1080x1350px (4:5)",
    copywriting:
      "Seminar Evaluasi Produk Digital | 28 Des 2026 pukul 13.00 WIB | Auditorium Lt. 4 | Daftar di s.id/sem-produk26",
    assetDriveUrl: "https://drive.google.com/drive/folders/1AssetValidSeminar2026",
    deadlineAt: "2027-01-15",
    ...overrides,
  };
}

function buildRequestFixture(
  overrides: Partial<DesignRequest> = {}
): DesignRequest {
  return {
    ticketId: "REQ-202612-901",
    submittedAt: "2026-12-10T02:00:00.000Z",
    division: "Event & Activation",
    requesterName: "Nadia Pramesti",
    requesterContact: "0812-8841-2201",
    requesterEmail: "nadia.pramesti@org.local",
    title: "Poster Workshop Pengujian Perangkat Lunak",
    mediaFormat: "Poster Acara (A3 / 4:5)",
    dimensionsNote: "A3 300 DPI dan 4:5 (1080x1350px)",
    copywriting:
      "Workshop QA Automation | 20 Des 2026 pukul 10.00 WIB | Ruang Lab 301 | Daftar gratis di s.id/ws-qa26",
    assetDriveUrl: "https://drive.google.com/drive/folders/1AssetWorkshopQA",
    deadlineAt: "2026-12-18",
    status: "Menunggu ACC",
    prNotes: "",
    picDesigner: "",
    acceptedAt: null,
    completedAt: null,
    updatedAt: "2026-12-10T02:00:00.000Z",
    gdriveResultUrl: "",
    sourceChannel: "ReqPR - WEB",
    ...overrides,
  };
}

describe("Validasi F3 (validateCreateRequest)", () => {
  it("menerima payload brief lengkap dengan tautan aset https valid", () => {
    const payload = buildValidCreatePayload();
    const result = validateCreateRequest(payload);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.division).toBe(payload.division);
      expect(result.data.title).toBe(payload.title);
      expect(result.data.requesterEmail).toBe(payload.requesterEmail);
      expect(result.data.assetDriveUrl).toBe(payload.assetDriveUrl);
    }
  });

  it("menerima payload brief valid ketika assetDriveUrl opsional dikosongkan", () => {
    const payload = buildValidCreatePayload({ assetDriveUrl: "" });
    const result = validateCreateRequest(payload);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.assetDriveUrl).toBe("");
    }
  });

  it("menolak payload dengan field wajib kosong", () => {
    const result = validateCreateRequest({
      division: "",
      requesterName: "   ",
      requesterContact: "",
      requesterEmail: "",
      title: "",
      mediaFormat: "",
      dimensionsNote: "",
      copywriting: "",
      deadlineAt: "",
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.division).toBeDefined();
      expect(result.errors.requesterName).toBeDefined();
      expect(result.errors.requesterContact).toBeDefined();
      expect(result.errors.requesterEmail).toBeDefined();
      expect(result.errors.title).toBeDefined();
      expect(result.errors.mediaFormat).toBeDefined();
      expect(result.errors.dimensionsNote).toBeDefined();
      expect(result.errors.copywriting).toBeDefined();
      expect(result.errors.deadlineAt).toBeDefined();
    }
  });

  it("menolak copywriting yang terlalu pendek (< 15 karakter)", () => {
    const payload = buildValidCreatePayload({ copywriting: "Teks singkat" });
    const result = validateCreateRequest(payload);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.copywriting).toBeDefined();
    }
  });

  it("menolak format email pemohon yang tidak valid", () => {
    const invalidEmails = ["bukan-email", "user@domain", "user @org.local"];

    for (const badEmail of invalidEmails) {
      const result = validateCreateRequest(
        buildValidCreatePayload({ requesterEmail: badEmail })
      );
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.errors.requesterEmail).toBeDefined();
      }
    }
  });

  it("menolak URL aset referensi non-HTTPS", () => {
    const invalidUrls = [
      "http://drive.google.com/drive/folders/1InsecureFolder",
      "ftp://files.org.local/aset.zip",
      "javascript:alert(1)",
      "bukan-tautan-valid",
    ];

    for (const badUrl of invalidUrls) {
      const result = validateCreateRequest(
        buildValidCreatePayload({ assetDriveUrl: badUrl })
      );
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.errors.assetDriveUrl).toBeDefined();
      }
    }
  });
});

describe("Privasi Data F7 (sanitizePublicRequest)", () => {
  it("menghapus sepenuhnya requesterContact dan requesterEmail sambil mempertahankan field publik", () => {
    const source = buildRequestFixture({
      status: "Selesai",
      picDesigner: "Raka Mahendra",
      prNotes: "Final sudah diunggah.",
      gdriveResultUrl: "https://drive.google.com/drive/folders/1FinalPublicTest",
    });

    const sanitized = sanitizePublicRequest(source);

    expect("requesterContact" in sanitized).toBe(false);
    expect("requesterEmail" in sanitized).toBe(false);
    const sanitizedRecord = sanitized as unknown as Record<string, unknown>;
    expect(sanitizedRecord.requesterContact).toBeUndefined();
    expect(sanitizedRecord.requesterEmail).toBeUndefined();

    expect(sanitized.ticketId).toBe(source.ticketId);
    expect(sanitized.status).toBe("Selesai");
    expect(sanitized.title).toBe(source.title);
    expect(sanitized.gdriveResultUrl).toBe(source.gdriveResultUrl);
    expect(sanitized.division).toBe(source.division);
    expect(sanitized.requesterName).toBe(source.requesterName);

    // Pastikan objek sumber asli tidak dimutasi
    expect(source.requesterContact).toBe("0812-8841-2201");
    expect(source.requesterEmail).toBe("nadia.pramesti@org.local");
  });

  it("menjamin nol kebocoran nomor WA dan email pada seluruh 14 tiket seed.json", () => {
    const seed = loadSeedData();
    const publicList = seed.requests.map((item) => sanitizePublicRequest(item));

    expect(publicList.length).toBe(14);
    for (const item of publicList) {
      expect("requesterContact" in item).toBe(false);
      expect("requesterEmail" in item).toBe(false);
      expect(item.ticketId).toMatch(/^REQ-\d{6}-\d{3}$/);
    }
  });
});

describe("Validasi F5 (validateUpdateRequest — Perlu Revisi Brief)", () => {
  const pendingTicket = buildRequestFixture({
    status: "Menunggu ACC",
    prNotes: "",
  });

  it("menolak perubahan ke Perlu Revisi Brief tanpa catatan alasan", () => {
    const emptyResult = validateUpdateRequest(
      { status: "Perlu Revisi Brief", prNotes: "" },
      pendingTicket
    );
    expect(emptyResult.ok).toBe(false);
    if (!emptyResult.ok) {
      expect(emptyResult.errors.prNotes).toBeDefined();
    }

    const shortResult = validateUpdateRequest(
      { status: "Perlu Revisi Brief", prNotes: "Kurang" },
      pendingTicket
    );
    expect(shortResult.ok).toBe(false);
    if (!shortResult.ok) {
      expect(shortResult.errors.prNotes).toBeDefined();
    }
  });

  it("menerima perubahan ke Perlu Revisi Brief dengan alasan >= 10 karakter", () => {
    const result = validateUpdateRequest(
      {
        status: "Perlu Revisi Brief",
        prNotes:
          "Folder aset Google Drive masih terkunci, mohon ubah ke Anyone with link.",
      },
      pendingTicket
    );

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.status).toBe("Perlu Revisi Brief");
      expect(result.data.prNotes).toContain("Anyone with link");
    }
  });
});

describe("Validasi F6 (isValidGoogleDriveUrl & validateUpdateRequest — Selesai)", () => {
  it("menerima tautan resmi https drive.google.com dan docs.google.com", () => {
    expect(
      isValidGoogleDriveUrl(
        "https://drive.google.com/drive/folders/1Final_REQ202612001_WorkshopUIUX"
      )
    ).toBe(true);
    expect(
      isValidGoogleDriveUrl(
        "https://drive.google.com/file/d/1Final_REQ202612003_Townhall/view"
      )
    ).toBe(true);
    expect(
      isValidGoogleDriveUrl(
        "https://docs.google.com/presentation/d/1FinalSlideDeck2026/edit"
      )
    ).toBe(true);
  });

  it("menolak URL bukan Google Drive, protokol http, dan string kosong", () => {
    expect(isValidGoogleDriveUrl("https://example.com")).toBe(false);
    expect(isValidGoogleDriveUrl("https://example.com/drive.google.com")).toBe(
      false
    );
    expect(
      isValidGoogleDriveUrl("http://drive.google.com/file/d/12345/view")
    ).toBe(false);
    expect(isValidGoogleDriveUrl("")).toBe(false);
    expect(isValidGoogleDriveUrl("   ")).toBe(false);
    expect(isValidGoogleDriveUrl("drive.google.com/drive/folders/abc")).toBe(
      false
    );
  });

  it("menolak transisi ke Selesai bila gdriveResultUrl tidak valid atau kosong", () => {
    const inProgressTicket = buildRequestFixture({
      status: "Diproses",
      picDesigner: "Raka Mahendra",
      acceptedAt: "2026-12-10T05:00:00.000Z",
      gdriveResultUrl: "",
    });

    const invalidInputs = [
      "https://example.com",
      "http://drive.google.com/file/d/12345/view",
      "",
    ];

    for (const badUrl of invalidInputs) {
      const result = validateUpdateRequest(
        { status: "Selesai", gdriveResultUrl: badUrl },
        inProgressTicket
      );
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.errors.gdriveResultUrl).toBeDefined();
      }
    }
  });

  it("menerima transisi ke Selesai dengan tautan drive.google.com atau docs.google.com valid", () => {
    const inProgressTicket = buildRequestFixture({
      status: "Diproses",
      picDesigner: "Alya Putri Maharani",
      acceptedAt: "2026-12-10T05:00:00.000Z",
      gdriveResultUrl: "",
    });

    const driveRes = validateUpdateRequest(
      {
        status: "Selesai",
        gdriveResultUrl:
          "https://drive.google.com/drive/folders/1FinalDesignOutput2026",
      },
      inProgressTicket
    );
    expect(driveRes.ok).toBe(true);

    const docsRes = validateUpdateRequest(
      {
        status: "Selesai",
        gdriveResultUrl:
          "https://docs.google.com/document/d/1FinalPressRelease2026/edit",
      },
      inProgressTicket
    );
    expect(docsRes.ok).toBe(true);
  });
});

describe("Autentikasi Internal PR (@/lib/auth)", () => {
  it("lolos verifikasi dengan kode akses dummy dan pasangan email/password dummy", () => {
    const byCode = verifyPrCredentials({
      accessCode: DUMMY_PR_CREDENTIALS.accessCode,
    });
    expect(byCode).not.toBeNull();
    expect(byCode?.authenticated).toBe(true);
    expect(byCode?.role).toBe("Tim PR");

    const byEmailPass = verifyPrCredentials({
      email: DUMMY_PR_CREDENTIALS.email,
      password: DUMMY_PR_CREDENTIALS.password,
    });
    expect(byEmailPass).not.toBeNull();
    expect(byEmailPass?.authenticated).toBe(true);
    expect(byEmailPass?.email).toBe(DUMMY_PR_CREDENTIALS.email);
  });

  it("menolak kredensial salah atau kosong", () => {
    expect(verifyPrCredentials({ accessCode: "KODE-SALAH-000" })).toBeNull();
    expect(
      verifyPrCredentials({
        email: DUMMY_PR_CREDENTIALS.email,
        password: "password-salah",
      })
    ).toBeNull();
    expect(
      verifyPrCredentials({
        email: "lain@org.local",
        password: DUMMY_PR_CREDENTIALS.password,
      })
    ).toBeNull();
    expect(verifyPrCredentials({})).toBeNull();
  });

  it("membuat dan memverifikasi session token valid serta menolak token yang dirusak", () => {
    const user = verifyPrCredentials({
      accessCode: DUMMY_PR_CREDENTIALS.accessCode,
    });
    expect(user).not.toBeNull();

    const token = createSessionToken(user!);
    expect(typeof token).toBe("string");
    expect(token.split(".").length).toBe(2);

    const verified = verifySessionToken(token);
    expect(verified).not.toBeNull();
    expect(verified?.authenticated).toBe(true);
    expect(verified?.role).toBe("Tim PR");
    expect(verified?.email).toBe(user!.email);

    // Token kosong / undefined / format salah
    expect(verifySessionToken(undefined)).toBeNull();
    expect(verifySessionToken("")).toBeNull();
    expect(verifySessionToken("token-tidak-valid")).toBeNull();

    // Signature dirusak (ubah karakter terakhir)
    const lastChar = token.slice(-1);
    const flippedLast = lastChar === "A" ? "B" : "A";
    const tamperedSig = `${token.slice(0, -1)}${flippedLast}`;
    expect(verifySessionToken(tamperedSig)).toBeNull();

    // Payload dirusak (modifikasi payload tanpa tanda tangan ulang)
    const [rawPayload, rawSig] = token.split(".");
    const forgedPayload = Buffer.from(
      JSON.stringify({
        name: "Penyerang",
        email: "attacker@example.com",
        role: "Tim PR",
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 3600,
      }),
      "utf8"
    ).toString("base64url");
    expect(forgedPayload).not.toBe(rawPayload);
    expect(verifySessionToken(`${forgedPayload}.${rawSig}`)).toBeNull();
  });
});

describe("KPI & Statistik Bulanan F10 (computeMonthlyStats)", () => {
  it("menghitung median waktu submit->ACC, rasio GDrive valid, on-time rate, dan breakdown divisi/PIC secara akurat", () => {
    const sampleRequests: DesignRequest[] = [
      // Triage 2 jam, Selesai tepat waktu, GDrive valid
      buildRequestFixture({
        ticketId: "REQ-202612-101",
        division: "Event & Activation",
        picDesigner: "Raka Mahendra",
        submittedAt: "2026-12-01T01:00:00.000Z",
        acceptedAt: "2026-12-01T03:00:00.000Z",
        deadlineAt: "2026-12-05",
        completedAt: "2026-12-04T10:00:00.000Z",
        status: "Selesai",
        gdriveResultUrl: "https://drive.google.com/drive/folders/1ValidA",
      }),
      // Triage 4 jam, Selesai terlambat (H+1), GDrive tidak valid
      buildRequestFixture({
        ticketId: "REQ-202612-102",
        division: "Event & Activation",
        picDesigner: "Raka Mahendra",
        submittedAt: "2026-12-02T01:00:00.000Z",
        acceptedAt: "2026-12-02T05:00:00.000Z",
        deadlineAt: "2026-12-06",
        completedAt: "2026-12-07T02:00:00.000Z",
        status: "Selesai",
        gdriveResultUrl: "https://example.com/bukan-drive",
      }),
      // Triage 6 jam, Diproses
      buildRequestFixture({
        ticketId: "REQ-202612-103",
        division: "Research & Development (RnD)",
        picDesigner: "Alya Putri Maharani",
        submittedAt: "2026-12-03T01:00:00.000Z",
        acceptedAt: "2026-12-03T07:00:00.000Z",
        deadlineAt: "2026-12-10",
        status: "Diproses",
      }),
      // Triage 14 jam (> 12 jam target), Diterima (ACC), PIC belum ditugaskan
      buildRequestFixture({
        ticketId: "REQ-202612-104",
        division: "Human Resource (HRD)",
        picDesigner: "",
        submittedAt: "2026-12-04T01:00:00.000Z",
        acceptedAt: "2026-12-04T15:00:00.000Z",
        deadlineAt: "2026-12-12",
        status: "Diterima (ACC)",
      }),
    ];

    const stats = computeMonthlyStats(sampleRequests, 5, "dummy");

    expect(stats.totalRequests).toBe(4);
    expect(stats.dataMode).toBe("dummy");
    expect(stats.recentNotificationsCount).toBe(5);
    expect(stats.statusCounts["Selesai"]).toBe(2);
    expect(stats.statusCounts["Diproses"]).toBe(1);
    expect(stats.statusCounts["Diterima (ACC)"]).toBe(1);
    expect(stats.statusCounts["Menunggu ACC"]).toBe(0);

    // Durasi triage terurut: [2, 4, 6, 14] -> median = (4 + 6) / 2 = 5 jam; <=12 jam = 3/4 (75%)
    expect(stats.kpi.medianTriageHours).toBe(5);
    expect(stats.kpi.triageWithinTargetPct).toBe(75);
    expect(stats.kpi.completedCount).toBe(2);
    expect(stats.kpi.completedWithValidGdrivePct).toBe(50);
    expect(stats.kpi.onTimeCompletedCount).toBe(1);
    expect(stats.kpi.onTimeCompletionRatePct).toBe(50);

    // Breakdown per divisi
    const eventDiv = stats.byDivision.find(
      (d) => d.division === "Event & Activation"
    );
    expect(eventDiv).toEqual({
      division: "Event & Activation",
      total: 2,
      completed: 2,
      inProgress: 0,
    });

    // Breakdown per PIC (termasuk yang belum ditugaskan)
    const rakaPic = stats.byPic.find((p) => p.picDesigner === "Raka Mahendra");
    expect(rakaPic).toEqual({
      picDesigner: "Raka Mahendra",
      activeCount: 0,
      completedCount: 2,
      totalCount: 2,
    });
    const unassignedPic = stats.byPic.find(
      (p) => p.picDesigner === "Belum Ditugaskan"
    );
    expect(unassignedPic?.activeCount).toBe(1);
  });

  it("konsisten terhadap dataset simulasi 14 tiket pada seed.json", () => {
    const seed = loadSeedData();
    const stats = computeMonthlyStats(
      seed.requests,
      seed.notifications.length,
      "dummy"
    );

    expect(stats.totalRequests).toBe(14);
    expect(stats.kpi.medianTriageHours).toBe(3.8);
    expect(stats.kpi.triageWithinTargetPct).toBe(100);
    expect(stats.kpi.completedWithValidGdrivePct).toBe(100);
    expect(stats.kpi.completedCount).toBe(4);
    expect(stats.kpi.onTimeCompletedCount).toBe(3);
    expect(stats.kpi.onTimeCompletionRatePct).toBe(75);
  });
});

describe("Ekspor Workbook XLSX (buildMasterWorkbookBuffer)", () => {
  it("menghasilkan buffer .xlsx valid yang terbaca oleh XLSX.read dengan 3 sheet baku", () => {
    const seed = loadSeedData();
    const stats = computeMonthlyStats(
      seed.requests,
      seed.notifications.length,
      "dummy"
    );

    const buffer = buildMasterWorkbookBuffer(
      seed.requests,
      stats,
      seed.notifications
    );

    expect(Buffer.isBuffer(buffer)).toBe(true);
    expect(buffer.length).toBeGreaterThan(0);

    const parsedWorkbook = XLSX.read(buffer, { type: "buffer" });
    expect(parsedWorkbook.SheetNames).toEqual([
      "Responses_Master",
      "Rekap_KPI_Bulanan",
      "Email_Log",
    ]);

    const masterRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(
      parsedWorkbook.Sheets["Responses_Master"]
    );
    expect(masterRows.length).toBe(seed.requests.length);
    expect(masterRows[0].Ticket_ID).toBe(seed.requests[0].ticketId);

    const kpiRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(
      parsedWorkbook.Sheets["Rekap_KPI_Bulanan"]
    );
    expect(kpiRows.length).toBeGreaterThan(5);

    const emailRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(
      parsedWorkbook.Sheets["Email_Log"]
    );
    expect(emailRows.length).toBe(seed.notifications.length);
    expect(emailRows[0].ID_Notifikasi).toBe(seed.notifications[0].id);
  });
});

describe("End-to-End Store Flow (createRequest -> updateRequest -> listNotifications)", () => {
  const dataDir = resolveRuntimeDataDir();
  const masterPath = path.join(dataDir, "reqpr-master.json");
  const outboxPath = path.join(dataDir, "email-outbox.json");

  let originalMasterRaw: string | null = null;
  let originalOutboxRaw: string | null = null;

  beforeAll(() => {
    originalMasterRaw = fs.existsSync(masterPath)
      ? fs.readFileSync(masterPath, "utf8")
      : null;
    originalOutboxRaw = fs.existsSync(outboxPath)
      ? fs.readFileSync(outboxPath, "utf8")
      : null;
  });

  beforeEach(() => {
    fs.rmSync(masterPath, { force: true });
    fs.rmSync(outboxPath, { force: true });
    resetStoreCache();
  });

  afterAll(() => {
    if (originalMasterRaw !== null) {
      fs.writeFileSync(masterPath, originalMasterRaw, "utf8");
    } else {
      fs.rmSync(masterPath, { force: true });
    }

    if (originalOutboxRaw !== null) {
      fs.writeFileSync(outboxPath, originalOutboxRaw, "utf8");
    } else {
      fs.rmSync(outboxPath, { force: true });
    }

    resetStoreCache();
  });

  it("menjalankan siklus lengkap submit baru -> ACC (F9) -> Diproses -> Selesai + Drive (F9)", async () => {
    // 1. Inisialisasi dari seed.json & cek perilaku cache listRequests
    const initial = await listRequests({ forceRefresh: true });
    expect(initial.requests.length).toBe(14);
    expect(initial.cached).toBe(false);

    const cachedRead = await listRequests();
    expect(cachedRead.cached).toBe(true);
    expect(cachedRead.requests.length).toBe(14);

    // 2. Submit tiket baru -> REQ-... berstatus Menunggu ACC
    const created = await createRequest(
      buildValidCreatePayload({
        title: "Poster Uji E2E Integrasi Store ReqPR",
      })
    );
    expect(created.ticketId).toMatch(/^REQ-\d{6}-\d{3}$/);
    expect(created.status).toBe("Menunggu ACC");
    expect(created.acceptedAt).toBeNull();
    expect(created.completedAt).toBeNull();
    expect(created.sourceChannel).toBe("ReqPR - WEB");

    const afterCreate = await listRequests({ forceRefresh: true });
    expect(afterCreate.requests.length).toBe(15);

    // 3. Ubah ke Diterima (ACC) -> isi acceptedAt & picu notifikasi email F9
    const accResult = await updateRequest(created.ticketId, {
      status: "Diterima (ACC)",
      picDesigner: "Raka Mahendra",
      prNotes: "Brief lengkap dan masuk antrean produksi.",
    });
    expect(accResult).not.toBeNull();
    expect(accResult!.request.status).toBe("Diterima (ACC)");
    expect(accResult!.request.acceptedAt).not.toBeNull();
    expect(Number.isNaN(Date.parse(accResult!.request.acceptedAt!))).toBe(false);
    expect(accResult!.request.picDesigner).toBe("Raka Mahendra");
    expect(accResult!.notification).not.toBeNull();
    expect(accResult!.notification?.triggerStatus).toBe("Diterima (ACC)");
    expect(accResult!.notification?.ticketId).toBe(created.ticketId);

    const logsAfterAcc = await listNotifications();
    const accLog = logsAfterAcc.find(
      (n) =>
        n.ticketId === created.ticketId && n.triggerStatus === "Diterima (ACC)"
    );
    expect(accLog).toBeDefined();

    // 4. Ubah ke Diproses -> tidak memicu notifikasi F9 tambahan
    const processResult = await updateRequest(created.ticketId, {
      status: "Diproses",
      picDesigner: "Raka Mahendra",
    });
    expect(processResult).not.toBeNull();
    expect(processResult!.request.status).toBe("Diproses");
    expect(processResult!.notification).toBeNull();

    // 5. Ubah ke Selesai dengan link Google Drive valid -> isi completedAt & picu email F9
    const finalDriveUrl =
      "https://drive.google.com/drive/folders/1Final_E2E_Test_ReqPR_2026";
    const doneResult = await updateRequest(created.ticketId, {
      status: "Selesai",
      gdriveResultUrl: finalDriveUrl,
      prNotes: "File final PNG dan PDF cetak sudah diunggah ke folder PR.",
    });
    expect(doneResult).not.toBeNull();
    expect(doneResult!.request.status).toBe("Selesai");
    expect(doneResult!.request.completedAt).not.toBeNull();
    expect(Number.isNaN(Date.parse(doneResult!.request.completedAt!))).toBe(
      false
    );
    expect(doneResult!.request.gdriveResultUrl).toBe(finalDriveUrl);
    expect(doneResult!.notification).not.toBeNull();
    expect(doneResult!.notification?.triggerStatus).toBe("Selesai");
    expect(doneResult!.notification?.bodyPreview).toContain(finalDriveUrl);

    const logsAfterDone = await listNotifications();
    const doneLog = logsAfterDone.find(
      (n) => n.ticketId === created.ticketId && n.triggerStatus === "Selesai"
    );
    expect(doneLog).toBeDefined();
    expect(doneLog?.bodyPreview).toContain(finalDriveUrl);
  });

  it("sanitizePublicRequest menghapus editToken (0 kebocoran token rahasia di publik)", () => {
    const source = buildRequestFixture({
      editToken: "a1b2c3d4e5f60718293a4b5c",
    });

    const sanitized = sanitizePublicRequest(source);
    const sanitizedRecord = sanitized as unknown as Record<string, unknown>;

    expect("editToken" in sanitized).toBe(false);
    expect(sanitizedRecord.editToken).toBeUndefined();
    expect("requesterContact" in sanitized).toBe(false);
    expect("requesterEmail" in sanitized).toBe(false);
    expect(source.editToken).toBe("a1b2c3d4e5f60718293a4b5c");
  });

  it("validateRequesterUpdate memvalidasi field opsional pemohon secara ketat", () => {
    const valid = validateRequesterUpdate({
      title: "Judul Baru Setelah Revisi Brief",
      copywriting: "Copywriting revisi yang sudah lengkap minimal 15 karakter.",
      deadlineAt: "2027-02-20",
      assetDriveUrl: "",
    });
    expect(valid.ok).toBe(true);

    const invalid = validateRequesterUpdate({
      title: "Abc",
      copywriting: "Pendek",
      deadlineAt: "2027-99-99",
      mediaFormat: "Format Tidak Dikenal",
      assetDriveUrl: "http://insecure.example.com/file",
    });
    expect(invalid.ok).toBe(false);
    if (!invalid.ok) {
      expect(invalid.errors.title).toBeDefined();
      expect(invalid.errors.copywriting).toBeDefined();
      expect(invalid.errors.deadlineAt).toBeDefined();
      expect(invalid.errors.mediaFormat).toBeDefined();
      expect(invalid.errors.assetDriveUrl).toBeDefined();
    }
  });

  it("updateRequest ke Perlu Revisi Brief otomatis memicu email berisi manageUrl & pemohon dapat revisi balik ke Menunggu ACC", async () => {
    const created = await createRequest(
      buildValidCreatePayload({
        title: "Poster Uji Alur Revisi Brief Mandiri",
      })
    );
    expect(created.editToken).toBeTruthy();

    // Cek email otomatis "Request Masuk" saat submit
    const logsAfterCreate = await listNotifications();
    const incomingLog = logsAfterCreate.find(
      (n) =>
        n.ticketId === created.ticketId && n.triggerStatus === "Request Masuk"
    );
    expect(incomingLog).toBeDefined();
    expect(incomingLog?.manageUrl).toContain(created.ticketId);
    expect(incomingLog?.manageUrl).toContain(created.editToken!);

    // Tim PR mengubah status ke Perlu Revisi Brief -> memicu email berisi manageUrl & alasan
    const revisionNote =
      "Mohon lengkapi jadwal acara dan buka akses folder aset Google Drive.";
    const revResult = await updateRequest(created.ticketId, {
      status: "Perlu Revisi Brief",
      prNotes: revisionNote,
    });
    expect(revResult).not.toBeNull();
    expect(revResult!.notification).not.toBeNull();
    expect(revResult!.notification?.triggerStatus).toBe("Perlu Revisi Brief");
    expect(revResult!.notification?.manageUrl).toContain(created.ticketId);
    expect(revResult!.notification?.manageUrl).toContain(created.editToken!);
    expect(revResult!.notification?.bodyPreview).toContain(revisionNote);

    // Pemohon lain dengan token salah ditolak (403)
    const wrongTokenEdit = await updateRequestByRequester(
      created.ticketId,
      "token-palsu-tidak-sah-000",
      { title: "Judul Percobaan Tidak Sah" }
    );
    expect(wrongTokenEdit.ok).toBe(false);
    if (!wrongTokenEdit.ok) {
      expect(wrongTokenEdit.code).toBe(403);
    }

    // Pemohon asli akses getRequestForOwner berhasil tanpa membocorkan editToken
    const ownerRead = await getRequestForOwner(
      created.ticketId,
      created.editToken!
    );
    expect(ownerRead.ok).toBe(true);
    if (ownerRead.ok) {
      expect("editToken" in ownerRead.request).toBe(false);
      expect(ownerRead.request.ticketId).toBe(created.ticketId);
    }

    // Pemohon asli edit dengan token benar -> otomatis kembali ke Menunggu ACC
    const validEdit = await updateRequestByRequester(
      created.ticketId,
      created.editToken!,
      {
        title: "Poster Uji Revisi Brief — Sudah Dilengkapi",
        copywriting:
          "Jadwal lengkap 28 Des 2026 pukul 13.00 WIB, folder aset sudah dibuka untuk publik.",
      }
    );
    expect(validEdit.ok).toBe(true);
    if (validEdit.ok) {
      expect(validEdit.resubmittedFromRevision).toBe(true);
      expect(validEdit.request.status).toBe("Menunggu ACC");
      expect(validEdit.request.title).toBe(
        "Poster Uji Revisi Brief — Sudah Dilengkapi"
      );
      expect("editToken" in validEdit.request).toBe(false);
    }
  });

  it("deleteRequestByRequester menolak token salah (403), menolak status Diproses/Selesai (409), dan berhasil saat Menunggu ACC", async () => {
    // 1. Tiket Menunggu ACC -> tolak token salah (403), sukses dengan token benar
    const draftTicket = await createRequest(
      buildValidCreatePayload({
        title: "Poster Uji Pembatalan Mandiri Pemohon",
      })
    );

    const wrongTokenDelete = await deleteRequestByRequester(
      draftTicket.ticketId,
      "token-orang-lain-1234567"
    );
    expect(wrongTokenDelete.ok).toBe(false);
    if (!wrongTokenDelete.ok) {
      expect(wrongTokenDelete.code).toBe(403);
    }

    const okDelete = await deleteRequestByRequester(
      draftTicket.ticketId,
      draftTicket.editToken!
    );
    expect(okDelete.ok).toBe(true);
    if (okDelete.ok) {
      expect(okDelete.ticketId).toBe(draftTicket.ticketId);
    }
    expect(await getRequestById(draftTicket.ticketId)).toBeNull();

    // 2. Tiket berstatus Diproses -> ditolak (409)
    const activeTicket = await createRequest(
      buildValidCreatePayload({
        title: "Poster Uji Kunci Status Produksi",
      })
    );
    await updateRequest(activeTicket.ticketId, {
      status: "Diproses",
      picDesigner: "Raka Mahendra",
    });

    const lockedDelete = await deleteRequestByRequester(
      activeTicket.ticketId,
      activeTicket.editToken!
    );
    expect(lockedDelete.ok).toBe(false);
    if (!lockedDelete.ok) {
      expect(lockedDelete.code).toBe(409);
    }

    const lockedEdit = await updateRequestByRequester(
      activeTicket.ticketId,
      activeTicket.editToken!,
      { title: "Tidak Boleh Diedit Saat Diproses" }
    );
    expect(lockedEdit.ok).toBe(false);
    if (!lockedEdit.ok) {
      expect(lockedEdit.code).toBe(409);
    }

    // 3. Tiket berstatus Selesai -> ditolak (409)
    await updateRequest(activeTicket.ticketId, {
      status: "Selesai",
      gdriveResultUrl: "https://drive.google.com/drive/folders/1FinalLockedTest",
    });
    const completedDelete = await deleteRequestByRequester(
      activeTicket.ticketId,
      activeTicket.editToken!
    );
    expect(completedDelete.ok).toBe(false);
    if (!completedDelete.ok) {
      expect(completedDelete.code).toBe(409);
    }
  });

  it("requestMagicLink menolak email berbeda (403) dan mengirim email untuk email cocok (termasuk tiket seed)", async () => {
    const seedTicket = await getRequestById("REQ-202612-010");
    expect(seedTicket).not.toBeNull();
    expect(seedTicket?.editToken).toBeTruthy();

    const mismatch = await requestMagicLink(
      "REQ-202612-010",
      "orang.lain@org.local"
    );
    expect(mismatch.ok).toBe(false);
    if (!mismatch.ok) {
      expect(mismatch.code).toBe(403);
    }

    const matched = await requestMagicLink(
      "REQ-202612-010",
      seedTicket!.requesterEmail.toUpperCase()
    );
    expect(matched.ok).toBe(true);
    if (matched.ok) {
      expect(matched.deliveryMode).toBe("DUMMY_LOG");
      expect(matched.manageUrl).toContain("REQ-202612-010");
      expect(matched.manageUrl).toContain(seedTicket!.editToken!);
      expect(matched.notification.triggerStatus).toBe("Tautan Kelola");
    }

    const logs = await listNotifications();
    const magicLog = logs.find(
      (n) =>
        n.ticketId === "REQ-202612-010" && n.triggerStatus === "Tautan Kelola"
    );
    expect(magicLog).toBeDefined();
    expect(magicLog?.manageUrl).toContain(seedTicket!.editToken!);
  });
});
