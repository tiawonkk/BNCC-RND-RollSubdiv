import * as XLSX from "xlsx";
import { REQUEST_STATUSES } from "@/lib/constants";
import type {
  DesignRequest,
  EmailNotificationLog,
  MonthlyStatsResponse,
} from "@/types/reqpr";

interface MasterRow {
  Ticket_ID: string;
  Tanggal_Masuk: string;
  Divisi: string;
  Nama_Pemohon: string;
  Kontak_Pemohon: string;
  Email_Pemohon: string;
  Judul_Desain: string;
  Format_Media: string;
  Ukuran_Spesifikasi: string;
  Copywriting: string;
  Link_Aset_Referensi: string;
  Deadline: string;
  Status: string;
  Catatan_PR: string;
  PIC_Desainer: string;
  Waktu_ACC: string;
  Waktu_Selesai: string;
  Terakhir_Diperbarui: string;
  Link_GDrive_Hasil: string;
  Kanal_Sumber: string;
}

interface KpiSummaryRow {
  Kategori: string;
  Metrik_Atau_Label: string;
  Nilai: string | number;
  Target_Atau_Keterangan: string;
}

interface EmailLogRow {
  ID_Notifikasi: string;
  Ticket_ID: string;
  Nama_Penerima: string;
  Email_Penerima: string;
  Divisi: string;
  Judul_Desain: string;
  Status_Pemicu: string;
  Subjek: string;
  Cuplikan_Isi: string;
  Waktu_Kirim: string;
  Mode_Pengiriman: string;
}

const MASTER_HEADERS: (keyof MasterRow)[] = [
  "Ticket_ID",
  "Tanggal_Masuk",
  "Divisi",
  "Nama_Pemohon",
  "Kontak_Pemohon",
  "Email_Pemohon",
  "Judul_Desain",
  "Format_Media",
  "Ukuran_Spesifikasi",
  "Copywriting",
  "Link_Aset_Referensi",
  "Deadline",
  "Status",
  "Catatan_PR",
  "PIC_Desainer",
  "Waktu_ACC",
  "Waktu_Selesai",
  "Terakhir_Diperbarui",
  "Link_GDrive_Hasil",
  "Kanal_Sumber",
];

const EMAIL_LOG_HEADERS: (keyof EmailLogRow)[] = [
  "ID_Notifikasi",
  "Ticket_ID",
  "Nama_Penerima",
  "Email_Penerima",
  "Divisi",
  "Judul_Desain",
  "Status_Pemicu",
  "Subjek",
  "Cuplikan_Isi",
  "Waktu_Kirim",
  "Mode_Pengiriman",
];

/**
 * Menghasilkan workbook Excel (.xlsx) berisi 3 sheet standar ReqPR - WEB:
 * 1. `Responses_Master` — seluruh baris permintaan desain
 * 2. `Rekap_KPI_Bulanan` — ringkasan KPI, distribusi status, divisi, dan beban kerja PIC
 * 3. `Email_Log` — riwayat notifikasi otomatis F9 (Diterima ACC & Selesai)
 */
export function buildMasterWorkbookBuffer(
  requests: DesignRequest[],
  stats: MonthlyStatsResponse,
  notifications: EmailNotificationLog[]
): Buffer {
  const workbook = XLSX.utils.book_new();

  // Sheet 1: Responses_Master
  const masterRows: MasterRow[] = requests.map((req) => ({
    Ticket_ID: req.ticketId,
    Tanggal_Masuk: req.submittedAt,
    Divisi: req.division,
    Nama_Pemohon: req.requesterName,
    Kontak_Pemohon: req.requesterContact,
    Email_Pemohon: req.requesterEmail,
    Judul_Desain: req.title,
    Format_Media: req.mediaFormat,
    Ukuran_Spesifikasi: req.dimensionsNote,
    Copywriting: req.copywriting,
    Link_Aset_Referensi: req.assetDriveUrl,
    Deadline: req.deadlineAt,
    Status: req.status,
    Catatan_PR: req.prNotes,
    PIC_Desainer: req.picDesigner,
    Waktu_ACC: req.acceptedAt ?? "",
    Waktu_Selesai: req.completedAt ?? "",
    Terakhir_Diperbarui: req.updatedAt,
    Link_GDrive_Hasil: req.gdriveResultUrl,
    Kanal_Sumber: req.sourceChannel,
  }));

  const masterSheet = XLSX.utils.json_to_sheet(masterRows, {
    header: MASTER_HEADERS,
  });
  masterSheet["!cols"] = [
    { wch: 18 },
    { wch: 24 },
    { wch: 28 },
    { wch: 22 },
    { wch: 18 },
    { wch: 28 },
    { wch: 40 },
    { wch: 30 },
    { wch: 34 },
    { wch: 50 },
    { wch: 44 },
    { wch: 14 },
    { wch: 20 },
    { wch: 44 },
    { wch: 22 },
    { wch: 24 },
    { wch: 24 },
    { wch: 24 },
    { wch: 46 },
    { wch: 20 },
  ];
  XLSX.utils.book_append_sheet(workbook, masterSheet, "Responses_Master");

  // Sheet 2: Rekap_KPI_Bulanan
  const kpiRows: KpiSummaryRow[] = [
    {
      Kategori: "Metadata",
      Metrik_Atau_Label: "Waktu Generate Rekap",
      Nilai: stats.generatedAt,
      Target_Atau_Keterangan: `Mode penyimpanan: ${stats.dataMode}`,
    },
    {
      Kategori: "Ringkasan KPI",
      Metrik_Atau_Label: "Total Permintaan Desain",
      Nilai: stats.totalRequests,
      Target_Atau_Keterangan: "Seluruh tiket tercatat di master",
    },
    {
      Kategori: "Ringkasan KPI",
      Metrik_Atau_Label: "Tingkat Adopsi Kanal Web (%)",
      Nilai: stats.kpi.webAdoptionRatePct,
      Target_Atau_Keterangan: `Target >= ${stats.kpi.webAdoptionTargetPct}%`,
    },
    {
      Kategori: "Ringkasan KPI",
      Metrik_Atau_Label: "Median Waktu Triage ACC (Jam)",
      Nilai: stats.kpi.medianTriageHours,
      Target_Atau_Keterangan: `Target <= ${stats.kpi.triageTargetHours} jam kerja`,
    },
    {
      Kategori: "Ringkasan KPI",
      Metrik_Atau_Label: "Triage Sesuai Target <= 12 Jam (%)",
      Nilai: stats.kpi.triageWithinTargetPct,
      Target_Atau_Keterangan: "Persentase tiket ACC dengan respon <= 12 jam",
    },
    {
      Kategori: "Ringkasan KPI",
      Metrik_Atau_Label: "Tiket Selesai dengan Link GDrive Valid (%)",
      Nilai: stats.kpi.completedWithValidGdrivePct,
      Target_Atau_Keterangan: `Target = ${stats.kpi.completedGdriveTargetPct}%`,
    },
    {
      Kategori: "Ringkasan KPI",
      Metrik_Atau_Label: "Ketepatan Waktu Penyelesaian (%)",
      Nilai: stats.kpi.onTimeCompletionRatePct,
      Target_Atau_Keterangan: `${stats.kpi.onTimeCompletedCount} dari ${stats.kpi.completedCount} tiket selesai tepat waktu`,
    },
    {
      Kategori: "Ringkasan KPI",
      Metrik_Atau_Label: "Total Log Notifikasi Email F9",
      Nilai: stats.recentNotificationsCount,
      Target_Atau_Keterangan: "Pemicu otomatis saat status Diterima (ACC) atau Selesai",
    },
    ...REQUEST_STATUSES.map((status) => ({
      Kategori: "Distribusi Status",
      Metrik_Atau_Label: status,
      Nilai: stats.statusCounts[status] ?? 0,
      Target_Atau_Keterangan: "Jumlah tiket pada status ini",
    })),
    ...stats.byDivision.map((div) => ({
      Kategori: "Per Divisi",
      Metrik_Atau_Label: div.division,
      Nilai: div.total,
      Target_Atau_Keterangan: `Selesai: ${div.completed} | Aktif: ${div.inProgress}`,
    })),
    ...stats.byPic.map((pic) => ({
      Kategori: "Beban Kerja PIC",
      Metrik_Atau_Label: pic.picDesigner,
      Nilai: pic.totalCount,
      Target_Atau_Keterangan: `Aktif: ${pic.activeCount} | Selesai: ${pic.completedCount}`,
    })),
  ];

  const kpiSheet = XLSX.utils.json_to_sheet(kpiRows);
  kpiSheet["!cols"] = [
    { wch: 20 },
    { wch: 42 },
    { wch: 24 },
    { wch: 48 },
  ];
  XLSX.utils.book_append_sheet(workbook, kpiSheet, "Rekap_KPI_Bulanan");

  // Sheet 3: Email_Log
  const emailRows: EmailLogRow[] = notifications.map((log) => ({
    ID_Notifikasi: log.id,
    Ticket_ID: log.ticketId,
    Nama_Penerima: log.recipientName,
    Email_Penerima: log.recipientEmail,
    Divisi: log.division,
    Judul_Desain: log.title,
    Status_Pemicu: log.triggerStatus,
    Subjek: log.subject,
    Cuplikan_Isi: log.bodyPreview,
    Waktu_Kirim: log.sentAt,
    Mode_Pengiriman: log.deliveryMode,
  }));

  const emailSheet = XLSX.utils.json_to_sheet(emailRows, {
    header: EMAIL_LOG_HEADERS,
  });
  emailSheet["!cols"] = [
    { wch: 18 },
    { wch: 18 },
    { wch: 22 },
    { wch: 28 },
    { wch: 28 },
    { wch: 38 },
    { wch: 18 },
    { wch: 44 },
    { wch: 64 },
    { wch: 24 },
    { wch: 16 },
  ];
  XLSX.utils.book_append_sheet(workbook, emailSheet, "Email_Log");

  const output = XLSX.write(workbook, {
    type: "buffer",
    bookType: "xlsx",
  }) as Buffer;

  return Buffer.isBuffer(output) ? output : Buffer.from(output);
}
