export type RequestStatus =
  | "Menunggu ACC"
  | "Perlu Revisi Brief"
  | "Diterima (ACC)"
  | "Diproses"
  | "Selesai";

export type MediaFormat =
  | "Poster Acara (A3 / 4:5)"
  | "Feed Instagram (4:5 / 1:1)"
  | "Instagram Story (9:16)"
  | "Spanduk / Banner (Landscape)"
  | "Pengumuman Resmi (PDF / 4:5)"
  | "Paket Publikasi Lengkap";

export type EmailTriggerStatus =
  | "Request Masuk"
  | "Diterima (ACC)"
  | "Perlu Revisi Brief"
  | "Selesai"
  | "Tautan Kelola";

export interface PRTeamMember {
  id: string;
  name: string;
  role: string;
  specialization: string;
  jobdesk: string[];
  capacityTarget: number;
}

export interface DesignRequest {
  ticketId: string;
  /**
   * Token rahasia kriptografis untuk CRUD mandiri pemohon tanpa login.
   * Dikirim hanya ke email pemohon dan WAJIB disensor dari endpoint publik F7.
   */
  editToken?: string;
  submittedAt: string;
  division: string;
  requesterName: string;
  requesterContact: string;
  requesterEmail: string;
  title: string;
  mediaFormat: MediaFormat;
  dimensionsNote: string;
  copywriting: string;
  assetDriveUrl: string;
  deadlineAt: string;
  status: RequestStatus;
  prNotes: string;
  picDesigner: string;
  acceptedAt: string | null;
  completedAt: string | null;
  updatedAt: string;
  gdriveResultUrl: string;
  sourceChannel: "ReqPR - WEB" | "GForm Terintegrasi";
}

/**
 * Representasi publik untuk F7 (Cek Status Antrean Tanpa Login).
 * Kontak pribadi (WA, email) & editToken WAJIB dihapus.
 */
export type PublicDesignRequest = Omit<
  DesignRequest,
  "requesterContact" | "requesterEmail" | "editToken"
>;

export interface CreateRequestInput {
  division: string;
  requesterName: string;
  requesterContact: string;
  requesterEmail: string;
  title: string;
  mediaFormat: MediaFormat;
  dimensionsNote: string;
  copywriting: string;
  assetDriveUrl?: string;
  deadlineAt: string;
}

export interface RequesterUpdateInput {
  division?: string;
  requesterName?: string;
  requesterContact?: string;
  title?: string;
  mediaFormat?: MediaFormat;
  dimensionsNote?: string;
  copywriting?: string;
  assetDriveUrl?: string;
  deadlineAt?: string;
}

export interface UpdateRequestInput {
  status?: RequestStatus;
  prNotes?: string;
  picDesigner?: string;
  gdriveResultUrl?: string;
}

export interface EmailNotificationLog {
  id: string;
  ticketId: string;
  recipientName: string;
  recipientEmail: string;
  division: string;
  title: string;
  triggerStatus: EmailTriggerStatus;
  subject: string;
  bodyPreview: string;
  manageUrl?: string;
  sentAt: string;
  deliveryMode: "DUMMY_LOG" | "SMTP_SENT" | "SMTP_FAILED_FALLBACK";
}

export interface DivisionStat {
  division: string;
  total: number;
  completed: number;
  inProgress: number;
}

export interface PicWorkloadStat {
  picDesigner: string;
  activeCount: number;
  completedCount: number;
  totalCount: number;
}

export interface MonthlyStatsResponse {
  generatedAt: string;
  dataMode: "dummy" | "google_sheets";
  totalRequests: number;
  statusCounts: Record<RequestStatus, number>;
  kpi: {
    webAdoptionRatePct: number;
    webAdoptionTargetPct: number;
    medianTriageHours: number;
    triageTargetHours: number;
    triageWithinTargetPct: number;
    completedWithValidGdrivePct: number;
    completedGdriveTargetPct: number;
    onTimeCompletionRatePct: number;
    completedCount: number;
    onTimeCompletedCount: number;
  };
  byDivision: DivisionStat[];
  byPic: PicWorkloadStat[];
  recentNotificationsCount: number;
}

export interface PRSessionUser {
  authenticated: boolean;
  name: string;
  email: string;
  role: "Tim PR";
}

export interface MasterDatabase {
  schemaVersion: string;
  lastSyncedAt: string;
  requests: DesignRequest[];
}
