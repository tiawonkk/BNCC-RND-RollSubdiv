/**
 * Generator File Excel Master Dummy: ReqPR_Master_Dummy.xlsx
 * ----------------------------------------------------------------------------
 * Peran       : System Analyst (Christian Immanuel Valerio & Dewi Salsabila Ramadhani)
 * Input       : d:\BINUS\bncc\RND\web\data\seed.json (14 requests + 6 notifications)
 * Dependency  : xlsx dari d:\BINUS\bncc\RND\web\node_modules\xlsx
 * Output      : d:\BINUS\bncc\RND\roles\02-system-analyst\ReqPR_Master_Dummy.xlsx
 *
 * Struktur Workbook (3 Sheet):
 *   1. Responses_Master  : 20 kolom baku (A:T) x 14 baris data seed
 *   2. Rekap_KPI_Bulanan : Rumus live Excel/Google Sheets + nilai cached terverifikasi
 *   3. Email_Log         : 11 kolom baku (A:K) x 6 baris log notifikasi F9
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const require = createRequire(import.meta.url);

// Muat package `xlsx` dari workspace web/node_modules/xlsx
const xlsxModulePath = path.resolve(__dirname, "../../web/node_modules/xlsx");
const XLSX = require(xlsxModulePath);

const SEED_PATH = path.resolve(__dirname, "../../web/data/seed.json");
const OUTPUT_PATH = path.resolve(__dirname, "ReqPR_Master_Dummy.xlsx");

const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;
const MS_PER_DAY = 24 * 60 * 60 * 1000;
const EXCEL_EPOCH_OFFSET = 25569; // 1970-01-01 dalam sistem tanggal Excel 1900

const REQUEST_STATUSES = [
  "Menunggu ACC",
  "Perlu Revisi Brief",
  "Diterima (ACC)",
  "Diproses",
  "Selesai",
];

const DIVISIONS = [
  "Event & Activation",
  "Research & Development (RnD)",
  "Learning & Training (LnT)",
  "Human Resource (HRD)",
  "External Relations",
  "Marketing & Sponsorship",
  "Finance & Operations",
  "Teknologi & Infrastruktur",
];

const PR_DESIGNERS = [
  "Raka Mahendra",
  "Alya Putri Maharani",
  "Dimas Prakoso",
  "Keisha Aurelia",
];

const MASTER_HEADERS = [
  "Timestamp Submit",
  "Divisi Pengaju",
  "Nama Pemohon",
  "Kontak Pemohon (WA/Chat)",
  "Email Pemohon",
  "Judul Materi / Acara",
  "Format Media",
  "Ukuran & Rasio Spesifik",
  "Teks Wajib (Copywriting)",
  "Link Aset Mentah (GDrive)",
  "Tanggal Deadline",
  "Ticket ID",
  "Status",
  "PR Notes",
  "PIC Designer",
  "Timestamp ACC",
  "Timestamp Selesai",
  "Updated At",
  "Link Hasil GDrive",
  "Source Channel",
];

const EMAIL_LOG_HEADERS = [
  "ID Log",
  "Ticket ID",
  "Nama Penerima",
  "Email Penerima",
  "Divisi",
  "Judul Materi",
  "Status Pemicu",
  "Subjek Email",
  "Ringkasan Isi",
  "Waktu Terkirim",
  "Mode Pengiriman",
];

/**
 * Konversi ISO-8601 UTC timestamp ke nomor seri tanggal Excel (zona waktu WIB / UTC+7).
 */
function isoDateTimeToExcelSerialWib(isoStr) {
  if (!isoStr) return null;
  const ms = Date.parse(isoStr);
  if (Number.isNaN(ms)) return null;
  return (ms + WIB_OFFSET_MS) / MS_PER_DAY + EXCEL_EPOCH_OFFSET;
}

/**
 * Konversi string tanggal YYYY-MM-DD ke nomor seri tanggal Excel (bilangan bulat).
 */
function isoDateToExcelSerial(dateStr) {
  if (!dateStr) return null;
  const parts = dateStr.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  const utcMidnight = Date.UTC(parts[0], parts[1] - 1, parts[2]);
  return utcMidnight / MS_PER_DAY + EXCEL_EPOCH_OFFSET;
}

/**
 * Hitung jumlah hari kerja (Senin-Jumat) inklusif antara dua Excel date integer,
 * setara fungsi Excel/Sheets NETWORKDAYS.INTL(startInt, endInt, 1).
 */
function networkDaysMonFri(startInt, endInt) {
  if (endInt < startInt) return 0;
  let count = 0;
  for (let d = startInt; d <= endInt; d += 1) {
    // 1970-01-01 (25569) adalah Kamis (dayOfWeek = 4; 0=Min, 6=Sab)
    const utcMs = (d - EXCEL_EPOCH_OFFSET) * MS_PER_DAY;
    const dow = new Date(utcMs).getUTCDay();
    if (dow >= 1 && dow <= 5) {
      count += 1;
    }
  }
  return count;
}

function clamp(val, min, max) {
  return Math.min(Math.max(val, min), max);
}

/**
 * Hitung durasi jam kerja efektif (Senin-Jumat 09.00-17.00 WIB) antara dua serial Excel WIB.
 * Identik secara matematis dengan rumus NETWORKDAYS.INTL pada Rekap_KPI_Bulanan.
 */
function calcWorkingHoursWib(startSerial, endSerial) {
  if (startSerial === null || endSerial === null) return null;
  const sDay = Math.floor(startSerial);
  const eDay = Math.floor(endSerial);
  const sFrac = startSerial - sDay;
  const eFrac = endSerial - eDay;

  const workStart = 9 / 24;
  const workEnd = 17 / 24;

  const fullDays = networkDaysMonFri(sDay, eDay);
  const endIsWorkday = networkDaysMonFri(eDay, eDay) > 0;
  const startIsWorkday = networkDaysMonFri(sDay, sDay) > 0;

  const endTime = endIsWorkday ? clamp(eFrac, workStart, workEnd) : workEnd;
  const startTime = startIsWorkday ? clamp(sFrac, workStart, workEnd) : workStart;

  const totalDaysFrac = (fullDays - 1) * (workEnd - workStart) + endTime - startTime;
  return Math.round(Math.max(0, totalDaysFrac * 24) * 100) / 100;
}

function calcMedian(nums) {
  if (!nums.length) return 0;
  const sorted = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];
}

function setCell(ws, ref, cellObj) {
  ws[ref] = cellObj;
}

function makeDateTimeCell(serial) {
  if (serial === null) return { t: "s", v: "" };
  return { t: "n", v: serial, z: "yyyy-mm-dd hh:mm:ss" };
}

function makeDateCell(serial) {
  if (serial === null) return { t: "s", v: "" };
  return { t: "n", v: serial, z: "yyyy-mm-dd" };
}

function buildResponsesMasterSheet(requests) {
  const ws = {};

  // Header baris 1 (A1:T1)
  MASTER_HEADERS.forEach((header, colIdx) => {
    const ref = XLSX.utils.encode_cell({ r: 0, c: colIdx });
    setCell(ws, ref, { t: "s", v: header });
  });

  // Baris data 2..(requests.length + 1)
  requests.forEach((req, idx) => {
    const r = idx + 1;
    const submittedSerial = isoDateTimeToExcelSerialWib(req.submittedAt);
    const deadlineSerial = isoDateToExcelSerial(req.deadlineAt);
    const acceptedSerial = isoDateTimeToExcelSerialWib(req.acceptedAt);
    const completedSerial = isoDateTimeToExcelSerialWib(req.completedAt);
    const updatedSerial = isoDateTimeToExcelSerialWib(req.updatedAt);

    const cells = [
      makeDateTimeCell(submittedSerial),
      { t: "s", v: req.division || "" },
      { t: "s", v: req.requesterName || "" },
      { t: "s", v: req.requesterContact || "" },
      { t: "s", v: req.requesterEmail || "" },
      { t: "s", v: req.title || "" },
      { t: "s", v: req.mediaFormat || "" },
      { t: "s", v: req.dimensionsNote || "" },
      { t: "s", v: req.copywriting || "" },
      { t: "s", v: req.assetDriveUrl || "" },
      makeDateCell(deadlineSerial),
      { t: "s", v: req.ticketId || "" },
      { t: "s", v: req.status || "" },
      { t: "s", v: req.prNotes || "" },
      { t: "s", v: req.picDesigner || "" },
      makeDateTimeCell(acceptedSerial),
      makeDateTimeCell(completedSerial),
      makeDateTimeCell(updatedSerial),
      { t: "s", v: req.gdriveResultUrl || "" },
      { t: "s", v: req.sourceChannel || "" },
    ];

    cells.forEach((cellObj, colIdx) => {
      const ref = XLSX.utils.encode_cell({ r, c: colIdx });
      setCell(ws, ref, cellObj);
    });
  });

  const lastRow = requests.length + 1;
  ws["!ref"] = `A1:T${lastRow}`;
  ws["!autofilter"] = { ref: `A1:T${lastRow}` };
  ws["!cols"] = [
    { wch: 21 }, // A: Timestamp Submit
    { wch: 28 }, // B: Divisi Pengaju
    { wch: 20 }, // C: Nama Pemohon
    { wch: 18 }, // D: Kontak Pemohon
    { wch: 26 }, // E: Email Pemohon
    { wch: 42 }, // F: Judul Materi
    { wch: 28 }, // G: Format Media
    { wch: 36 }, // H: Ukuran & Rasio
    { wch: 52 }, // I: Copywriting
    { wch: 42 }, // J: Link Aset Mentah
    { wch: 15 }, // K: Tanggal Deadline
    { wch: 18 }, // L: Ticket ID
    { wch: 20 }, // M: Status
    { wch: 46 }, // N: PR Notes
    { wch: 20 }, // O: PIC Designer
    { wch: 21 }, // P: Timestamp ACC
    { wch: 21 }, // Q: Timestamp Selesai
    { wch: 21 }, // R: Updated At
    { wch: 44 }, // S: Link Hasil GDrive
    { wch: 20 }, // T: Source Channel
  ];

  return ws;
}

function buildRekapKpiSheet(requests) {
  const ws = {};
  const m = "Responses_Master";
  const helperStartRow = 44;
  const helperEndRow = 243;

  // Hitung nilai aktual (cached values) dari data seed agar sel formula langsung terbaca akurat
  const totalRequests = requests.length;
  const webCount = requests.filter((r) => r.sourceChannel === "ReqPR - WEB").length;
  const webAdoptionRate = totalRequests > 0 ? webCount / totalRequests : 0;

  const helperStats = requests.map((req, idx) => {
    const sSer = isoDateTimeToExcelSerialWib(req.submittedAt);
    const aSer = isoDateTimeToExcelSerialWib(req.acceptedAt);
    const cSer = isoDateTimeToExcelSerialWib(req.completedAt);
    const dSer = isoDateToExcelSerial(req.deadlineAt);

    const calHours =
      sSer !== null && aSer !== null
        ? Math.round((aSer - sSer) * 24 * 100) / 100
        : null;
    const workHours =
      sSer !== null && aSer !== null ? calcWorkingHoursWib(sSer, aSer) : null;
    const onTime =
      req.status === "Selesai" && cSer !== null && dSer !== null
        ? Math.floor(cSer) <= Math.floor(dSer)
          ? 1
          : 0
        : null;

    return {
      mRow: idx + 2,
      ticketId: req.ticketId,
      calHours,
      workHours,
      onTime,
    };
  });

  const validCalHours = helperStats
    .map((h) => h.calHours)
    .filter((v) => v !== null);
  const validWorkHours = helperStats
    .map((h) => h.workHours)
    .filter((v) => v !== null);
  const validOnTime = helperStats
    .map((h) => h.onTime)
    .filter((v) => v !== null);

  const medianWorkHours = calcMedian(validWorkHours);
  const medianCalHours = calcMedian(validCalHours);
  const accWithin12Work = validWorkHours.filter((h) => h >= 0 && h <= 12).length;
  const accWithin12WorkPct =
    validWorkHours.length > 0 ? accWithin12Work / validWorkHours.length : 0;

  const completedReqs = requests.filter((r) => r.status === "Selesai");
  const completedValidGdrive = completedReqs.filter((r) =>
    (r.gdriveResultUrl || "").startsWith("https://drive.google.com/")
  ).length;
  const completedValidGdrivePct =
    completedReqs.length > 0 ? completedValidGdrive / completedReqs.length : 0;

  const onTimeSum = validOnTime.reduce((acc, v) => acc + v, 0);
  const onTimeRate =
    validOnTime.length > 0 ? onTimeSum / validOnTime.length : 0;

  // Judul & Catatan Epistemik
  setCell(ws, "A1", {
    t: "s",
    v: "REKAP KPI BULANAN — ReqPR - WEB (DATA SIMULASI DUMMY)",
  });
  setCell(ws, "A2", {
    t: "s",
    v: "Sumber: web/data/seed.json (14 tiket dummy). Rumus terhubung langsung ke sheet Responses_Master.",
  });

  // Baris 4: Input Audit Shadow Requests
  setCell(ws, "A4", {
    t: "s",
    v: "Input Audit Manual — Request Jalur Informal (WA/LINE di luar sistem)",
  });
  setCell(ws, "C4", { t: "n", v: 0, z: "#,##0" });
  setCell(ws, "D4", {
    t: "s",
    v: "Diisi Koordinator PR saat audit bulanan (0 pada simulasi dummy)",
  });

  // Blok 1: Tabel Ringkasan KPI (Baris 6..12)
  const kpiHeaders = [
    "Kode KPI",
    "Indikator Kinerja",
    "Nilai Aktual",
    "Target",
    "Status Capaian",
    "Keterangan",
  ];
  kpiHeaders.forEach((h, idx) => {
    setCell(ws, XLSX.utils.encode_cell({ r: 5, c: idx }), { t: "s", v: h });
  });

  // Row 7: KPI 1
  setCell(ws, "A7", { t: "s", v: "KPI 1" });
  setCell(ws, "B7", {
    t: "s",
    v: "Persentase Request Masuk via ReqPR - WEB",
  });
  setCell(ws, "C7", {
    t: "n",
    f: `IFERROR(COUNTIF(${m}!T2:T1000,"ReqPR - WEB")/(COUNTA(${m}!L2:L1000)+$C$4),0)`,
    v: webAdoptionRate,
    z: "0.00%",
  });
  setCell(ws, "D7", { t: "s", v: ">= 95%" });
  setCell(ws, "E7", {
    t: "s",
    f: `IF(COUNTA(${m}!L2:L1000)=0,"BELUM ADA DATA",IF(C7>=0.95,"TERCAPAI","PERLU PERBAIKAN"))`,
    v: webAdoptionRate >= 0.95 ? "TERCAPAI" : "PERLU PERBAIKAN",
  });
  setCell(ws, "F7", {
    t: "s",
    f: `COUNTIF(${m}!T2:T1000,"ReqPR - WEB")&" dari "&(COUNTA(${m}!L2:L1000)+$C$4)&" total request"`,
    v: `${webCount} dari ${totalRequests} total request`,
  });

  // Row 8: KPI 2a (Jam Kerja)
  setCell(ws, "A8", { t: "s", v: "KPI 2a" });
  setCell(ws, "B8", {
    t: "s",
    v: "Median Waktu Submit -> ACC (Jam Kerja 09.00-17.00 WIB)",
  });
  setCell(ws, "C8", {
    t: "n",
    f: `IFERROR(MEDIAN(D${helperStartRow}:D${helperEndRow}),0)`,
    v: medianWorkHours,
    z: '0.00" jam"',
  });
  setCell(ws, "D8", { t: "s", v: "<= 12 jam kerja" });
  setCell(ws, "E8", {
    t: "s",
    f: `IF(COUNT(D${helperStartRow}:D${helperEndRow})=0,"BELUM ADA ACC",IF(C8<=12,"TERCAPAI","PERLU PERBAIKAN"))`,
    v: medianWorkHours <= 12 ? "TERCAPAI" : "PERLU PERBAIKAN",
  });
  setCell(ws, "F8", {
    t: "s",
    f: `"Basis "&COUNT(D${helperStartRow}:D${helperEndRow})&" tiket ter-ACC (Senin-Jumat 09.00-17.00)"`,
    v: `Basis ${validWorkHours.length} tiket ter-ACC (Senin-Jumat 09.00-17.00)`,
  });

  // Row 9: KPI 2b (% <= 12 Jam Kerja)
  setCell(ws, "A9", { t: "s", v: "KPI 2b" });
  setCell(ws, "B9", {
    t: "s",
    v: "Proporsi Brief ACC dalam <= 12 Jam Kerja",
  });
  setCell(ws, "C9", {
    t: "n",
    f: `IFERROR(COUNTIFS(D${helperStartRow}:D${helperEndRow},"<=12",D${helperStartRow}:D${helperEndRow},">=0")/COUNT(D${helperStartRow}:D${helperEndRow}),0)`,
    v: accWithin12WorkPct,
    z: "0.00%",
  });
  setCell(ws, "D9", { t: "s", v: ">= 90%" });
  setCell(ws, "E9", {
    t: "s",
    f: `IF(COUNT(D${helperStartRow}:D${helperEndRow})=0,"BELUM ADA ACC",IF(AND(C8<=12,C9>=0.9),"TERCAPAI","PERLU PERBAIKAN"))`,
    v:
      medianWorkHours <= 12 && accWithin12WorkPct >= 0.9
        ? "TERCAPAI"
        : "PERLU PERBAIKAN",
  });
  setCell(ws, "F9", {
    t: "s",
    f: `COUNTIFS(D${helperStartRow}:D${helperEndRow},"<=12",D${helperStartRow}:D${helperEndRow},">=0")&" dari "&COUNT(D${helperStartRow}:D${helperEndRow})&" tiket ACC <= 12 jam kerja"`,
    v: `${accWithin12Work} dari ${validWorkHours.length} tiket ACC <= 12 jam kerja`,
  });

  // Row 10: KPI 2c (Jam Kalender / Elapsed)
  setCell(ws, "A10", { t: "s", v: "KPI 2c" });
  setCell(ws, "B10", {
    t: "s",
    v: "Median Waktu Submit -> ACC (Jam Kalender / Elapsed)",
  });
  setCell(ws, "C10", {
    t: "n",
    f: `IFERROR(MEDIAN(C${helperStartRow}:C${helperEndRow}),0)`,
    v: medianCalHours,
    z: '0.00" jam"',
  });
  setCell(ws, "D10", { t: "s", v: "Pembanding" });
  setCell(ws, "E10", { t: "s", v: "MONITORING" });
  setCell(ws, "F10", {
    t: "s",
    v: "Selisih waktu kalender penuh (termasuk malam & akhir pekan)",
  });

  // Row 11: KPI 3
  setCell(ws, "A11", { t: "s", v: "KPI 3" });
  setCell(ws, "B11", {
    t: "s",
    v: "Rasio Tiket Selesai dengan Link Hasil GDrive Valid",
  });
  setCell(ws, "C11", {
    t: "n",
    f: `IFERROR(COUNTIFS(${m}!M2:M1000,"Selesai",${m}!S2:S1000,"https://drive.google.com/*")/COUNTIF(${m}!M2:M1000,"Selesai"),0)`,
    v: completedValidGdrivePct,
    z: "0.00%",
  });
  setCell(ws, "D11", { t: "s", v: "100%" });
  setCell(ws, "E11", {
    t: "s",
    f: `IF(COUNTIF(${m}!M2:M1000,"Selesai")=0,"BELUM ADA SELESAI",IF(C11>=1,"TERCAPAI","PERLU PERBAIKAN"))`,
    v: completedValidGdrivePct >= 1 ? "TERCAPAI" : "PERLU PERBAIKAN",
  });
  setCell(ws, "F11", {
    t: "s",
    f: `COUNTIFS(${m}!M2:M1000,"Selesai",${m}!S2:S1000,"https://drive.google.com/*")&" dari "&COUNTIF(${m}!M2:M1000,"Selesai")&" tiket Selesai"`,
    v: `${completedValidGdrive} dari ${completedReqs.length} tiket Selesai`,
  });

  // Row 12: KPI Pendukung On-Time
  setCell(ws, "A12", { t: "s", v: "KPI +" });
  setCell(ws, "B12", {
    t: "s",
    v: "Ketepatan Waktu Penyelesaian (On-Time Completion Rate)",
  });
  setCell(ws, "C12", {
    t: "n",
    f: `IFERROR(SUM(E${helperStartRow}:E${helperEndRow})/COUNT(E${helperStartRow}:E${helperEndRow}),0)`,
    v: onTimeRate,
    z: "0.00%",
  });
  setCell(ws, "D12", { t: "s", v: "Monitoring" });
  setCell(ws, "E12", { t: "s", v: "MONITORING" });
  setCell(ws, "F12", {
    t: "s",
    f: `SUM(E${helperStartRow}:E${helperEndRow})&" tepat waktu dari "&COUNT(E${helperStartRow}:E${helperEndRow})&" tiket Selesai"`,
    v: `${onTimeSum} tepat waktu dari ${validOnTime.length} tiket Selesai`,
  });

  // Blok 2: Distribusi per Status (Baris 14..21)
  setCell(ws, "A14", { t: "s", v: "DISTRIBUSI TIKET PER STATUS" });
  setCell(ws, "A15", { t: "s", v: "Status" });
  setCell(ws, "B15", { t: "s", v: "Jumlah Tiket" });
  setCell(ws, "C15", { t: "s", v: "Persentase" });

  REQUEST_STATUSES.forEach((st, idx) => {
    const rowNum = 16 + idx;
    const cnt = requests.filter((r) => r.status === st).length;
    setCell(ws, `A${rowNum}`, { t: "s", v: st });
    setCell(ws, `B${rowNum}`, {
      t: "n",
      f: `COUNTIF(${m}!$M$2:$M$1000,A${rowNum})`,
      v: cnt,
      z: "#,##0",
    });
    setCell(ws, `C${rowNum}`, {
      t: "n",
      f: `IFERROR(B${rowNum}/COUNTA(${m}!$L$2:$L$1000),0)`,
      v: totalRequests > 0 ? cnt / totalRequests : 0,
      z: "0.00%",
    });
  });

  setCell(ws, "A21", { t: "s", v: "Total Tiket" });
  setCell(ws, "B21", {
    t: "n",
    f: "SUM(B16:B20)",
    v: totalRequests,
    z: "#,##0",
  });
  setCell(ws, "C21", {
    t: "n",
    f: "SUM(C16:C20)",
    v: totalRequests > 0 ? 1 : 0,
    z: "0.00%",
  });

  // Blok 3: Rekap per Divisi (Baris 23..32)
  setCell(ws, "A23", { t: "s", v: "REKAP PER DIVISI" });
  setCell(ws, "A24", { t: "s", v: "Divisi" });
  setCell(ws, "B24", { t: "s", v: "Total Request" });
  setCell(ws, "C24", { t: "s", v: "Selesai" });
  setCell(ws, "D24", { t: "s", v: "Sedang Berjalan" });

  DIVISIONS.forEach((div, idx) => {
    const rowNum = 25 + idx;
    const total = requests.filter((r) => r.division === div).length;
    const done = requests.filter(
      (r) => r.division === div && r.status === "Selesai"
    ).length;
    setCell(ws, `A${rowNum}`, { t: "s", v: div });
    setCell(ws, `B${rowNum}`, {
      t: "n",
      f: `COUNTIF(${m}!$B$2:$B$1000,A${rowNum})`,
      v: total,
      z: "#,##0",
    });
    setCell(ws, `C${rowNum}`, {
      t: "n",
      f: `COUNTIFS(${m}!$B$2:$B$1000,A${rowNum},${m}!$M$2:$M$1000,"Selesai")`,
      v: done,
      z: "#,##0",
    });
    setCell(ws, `D${rowNum}`, {
      t: "n",
      f: `B${rowNum}-C${rowNum}`,
      v: total - done,
      z: "#,##0",
    });
  });

  // Blok 4: Beban Kerja per PIC Designer (Baris 34..40)
  setCell(ws, "A34", { t: "s", v: "BEBAN KERJA PER PIC DESIGNER" });
  setCell(ws, "A35", { t: "s", v: "PIC Designer" });
  setCell(ws, "B35", { t: "s", v: "Aktif (ACC/Diproses)" });
  setCell(ws, "C35", { t: "s", v: "Selesai" });
  setCell(ws, "D35", { t: "s", v: "Total Ditugaskan" });

  PR_DESIGNERS.forEach((pic, idx) => {
    const rowNum = 36 + idx;
    const active = requests.filter(
      (r) =>
        r.picDesigner === pic &&
        (r.status === "Diterima (ACC)" || r.status === "Diproses")
    ).length;
    const done = requests.filter(
      (r) => r.picDesigner === pic && r.status === "Selesai"
    ).length;
    const total = requests.filter((r) => r.picDesigner === pic).length;

    setCell(ws, `A${rowNum}`, { t: "s", v: pic });
    setCell(ws, `B${rowNum}`, {
      t: "n",
      f: `COUNTIFS(${m}!$O$2:$O$1000,A${rowNum},${m}!$M$2:$M$1000,"Diterima (ACC)")+COUNTIFS(${m}!$O$2:$O$1000,A${rowNum},${m}!$M$2:$M$1000,"Diproses")`,
      v: active,
      z: "#,##0",
    });
    setCell(ws, `C${rowNum}`, {
      t: "n",
      f: `COUNTIFS(${m}!$O$2:$O$1000,A${rowNum},${m}!$M$2:$M$1000,"Selesai")`,
      v: done,
      z: "#,##0",
    });
    setCell(ws, `D${rowNum}`, {
      t: "n",
      f: `COUNTIF(${m}!$O$2:$O$1000,A${rowNum})`,
      v: total,
      z: "#,##0",
    });
  });

  // Baris 40: Belum Ditugaskan
  const unassignedActive = requests.filter(
    (r) => !r.picDesigner && r.status !== "Selesai"
  ).length;
  const unassignedDone = requests.filter(
    (r) => !r.picDesigner && r.status === "Selesai"
  ).length;
  const unassignedTotal = requests.filter((r) => !r.picDesigner).length;

  setCell(ws, "A40", { t: "s", v: "Belum Ditugaskan" });
  setCell(ws, "B40", {
    t: "n",
    f: `COUNTIFS(${m}!$L$2:$L$1000,"<>",${m}!$O$2:$O$1000,"",${m}!$M$2:$M$1000,"<>Selesai")`,
    v: unassignedActive,
    z: "#,##0",
  });
  setCell(ws, "C40", {
    t: "n",
    f: `COUNTIFS(${m}!$L$2:$L$1000,"<>",${m}!$O$2:$O$1000,"",${m}!$M$2:$M$1000,"Selesai")`,
    v: unassignedDone,
    z: "#,##0",
  });
  setCell(ws, "D40", {
    t: "n",
    f: `COUNTIFS(${m}!$L$2:$L$1000,"<>",${m}!$O$2:$O$1000,"")`,
    v: unassignedTotal,
    z: "#,##0",
  });

  // Blok 5: Tabel Helper Non-Array (Baris 42..57 untuk 14 baris data seed)
  setCell(ws, "A42", {
    t: "s",
    v: "TABEL HELPER KALKULASI DURASI & ON-TIME (OTOMATIS — KOMPATIBEL EXCEL & GOOGLE SHEETS)",
  });
  const helperHeaders = [
    "Baris Master",
    "Ticket ID",
    "Durasi Triage Kalender (Jam)",
    "Durasi Triage Jam Kerja (Jam)",
    "On-Time (1=Ya, 0=Telat)",
  ];
  helperHeaders.forEach((h, idx) => {
    setCell(ws, XLSX.utils.encode_cell({ r: 42, c: idx }), { t: "s", v: h });
  });

  helperStats.forEach((item, idx) => {
    const rNum = helperStartRow + idx; // 44..57
    const mRow = item.mRow; // 2..15

    const calFormula = `IF(AND(ISNUMBER(${m}!A${mRow}),ISNUMBER(${m}!P${mRow})),ROUND((${m}!P${mRow}-${m}!A${mRow})*24,2),"")`;
    const workFormula =
      `IF(AND(ISNUMBER(${m}!A${mRow}),ISNUMBER(${m}!P${mRow})),` +
      `ROUND(MAX(0,((NETWORKDAYS.INTL(INT(${m}!A${mRow}),INT(${m}!P${mRow}),1)-1)*(17/24-9/24)` +
      `+IF(NETWORKDAYS.INTL(INT(${m}!P${mRow}),INT(${m}!P${mRow}),1),MEDIAN(MOD(${m}!P${mRow},1),9/24,17/24),17/24)` +
      `-IF(NETWORKDAYS.INTL(INT(${m}!A${mRow}),INT(${m}!A${mRow}),1),MEDIAN(MOD(${m}!A${mRow},1),9/24,17/24),9/24))*24),2),"")`;
    const onTimeFormula = `IF(AND(${m}!M${mRow}="Selesai",ISNUMBER(${m}!Q${mRow}),ISNUMBER(${m}!K${mRow})),IF(INT(${m}!Q${mRow})<=INT(${m}!K${mRow}),1,0),"")`;

    setCell(ws, `A${rNum}`, { t: "n", v: mRow, z: "#,##0" });
    setCell(ws, `B${rNum}`, {
      t: "s",
      f: `${m}!L${mRow}`,
      v: item.ticketId,
    });

    if (item.calHours !== null) {
      setCell(ws, `C${rNum}`, {
        t: "n",
        f: calFormula,
        v: item.calHours,
        z: "0.00",
      });
    } else {
      setCell(ws, `C${rNum}`, { t: "s", f: calFormula, v: "" });
    }

    if (item.workHours !== null) {
      setCell(ws, `D${rNum}`, {
        t: "n",
        f: workFormula,
        v: item.workHours,
        z: "0.00",
      });
    } else {
      setCell(ws, `D${rNum}`, { t: "s", f: workFormula, v: "" });
    }

    if (item.onTime !== null) {
      setCell(ws, `E${rNum}`, {
        t: "n",
        f: onTimeFormula,
        v: item.onTime,
        z: "#,##0",
      });
    } else {
      setCell(ws, `E${rNum}`, { t: "s", f: onTimeFormula, v: "" });
    }
  });

  const lastHelperRow = helperStartRow + helperStats.length - 1;
  ws["!ref"] = `A1:F${lastHelperRow}`;
  ws["!cols"] = [
    { wch: 30 }, // A
    { wch: 50 }, // B
    { wch: 24 }, // C
    { wch: 24 }, // D
    { wch: 22 }, // E
    { wch: 52 }, // F
  ];

  return {
    ws,
    metrics: {
      totalRequests,
      webCount,
      webAdoptionRatePct: Number((webAdoptionRate * 100).toFixed(2)),
      medianWorkHours,
      medianCalHours,
      accCount: validWorkHours.length,
      accWithin12WorkPct: Number((accWithin12WorkPct * 100).toFixed(2)),
      completedCount: completedReqs.length,
      completedValidGdrive,
      completedValidGdrivePct: Number((completedValidGdrivePct * 100).toFixed(2)),
      onTimeSum,
      onTimeRatePct: Number((onTimeRate * 100).toFixed(2)),
    },
  };
}

function buildEmailLogSheet(notifications) {
  const ws = {};

  EMAIL_LOG_HEADERS.forEach((header, colIdx) => {
    const ref = XLSX.utils.encode_cell({ r: 0, c: colIdx });
    setCell(ws, ref, { t: "s", v: header });
  });

  notifications.forEach((log, idx) => {
    const r = idx + 1;
    const sentSerial = isoDateTimeToExcelSerialWib(log.sentAt);

    const cells = [
      { t: "s", v: log.id || "" },
      { t: "s", v: log.ticketId || "" },
      { t: "s", v: log.recipientName || "" },
      { t: "s", v: log.recipientEmail || "" },
      { t: "s", v: log.division || "" },
      { t: "s", v: log.title || "" },
      { t: "s", v: log.triggerStatus || "" },
      { t: "s", v: log.subject || "" },
      { t: "s", v: log.bodyPreview || "" },
      makeDateTimeCell(sentSerial),
      { t: "s", v: log.deliveryMode || "" },
    ];

    cells.forEach((cellObj, colIdx) => {
      const ref = XLSX.utils.encode_cell({ r, c: colIdx });
      setCell(ws, ref, cellObj);
    });
  });

  const lastRow = notifications.length + 1;
  ws["!ref"] = `A1:K${lastRow}`;
  ws["!autofilter"] = { ref: `A1:K${lastRow}` };
  ws["!cols"] = [
    { wch: 18 }, // A: ID Log
    { wch: 18 }, // B: Ticket ID
    { wch: 22 }, // C: Nama Penerima
    { wch: 26 }, // D: Email Penerima
    { wch: 28 }, // E: Divisi
    { wch: 42 }, // F: Judul Materi
    { wch: 18 }, // G: Status Pemicu
    { wch: 48 }, // H: Subjek Email
    { wch: 68 }, // I: Ringkasan Isi
    { wch: 21 }, // J: Waktu Terkirim
    { wch: 16 }, // K: Mode Pengiriman
  ];

  return ws;
}

function main() {
  if (!fs.existsSync(SEED_PATH)) {
    throw new Error(`File seed tidak ditemukan di: ${SEED_PATH}`);
  }

  const raw = fs.readFileSync(SEED_PATH, "utf8");
  const seed = JSON.parse(raw);

  const requests = Array.isArray(seed.requests) ? seed.requests : [];
  const notifications = Array.isArray(seed.notifications)
    ? seed.notifications
    : [];

  if (requests.length === 0) {
    throw new Error("seed.json tidak berisi data requests.");
  }

  const wb = XLSX.utils.book_new();
  wb.Props = {
    Title: "ReqPR_Master_Dummy",
    Subject: "ReqPR - WEB (Cluster 1 PR) Master Spreadsheet Dummy",
    Author: "System Analyst — Christian Immanuel Valerio & Dewi Salsabila Ramadhani",
    CreatedDate: new Date("2026-12-19T14:00:00.000Z"),
  };

  const masterWs = buildResponsesMasterSheet(requests);
  const { ws: kpiWs, metrics } = buildRekapKpiSheet(requests);
  const emailWs = buildEmailLogSheet(notifications);

  XLSX.utils.book_append_sheet(wb, masterWs, "Responses_Master");
  XLSX.utils.book_append_sheet(wb, kpiWs, "Rekap_KPI_Bulanan");
  XLSX.utils.book_append_sheet(wb, emailWs, "Email_Log");

  XLSX.writeFile(wb, OUTPUT_PATH, { bookType: "xlsx", compression: true });

  const stat = fs.statSync(OUTPUT_PATH);
  console.log("Berhasil membuat workbook:", OUTPUT_PATH);
  console.log("Ukuran file (bytes):", stat.size);
  console.log("Jumlah requests (Responses_Master):", requests.length);
  console.log("Jumlah notifications (Email_Log):", notifications.length);
  console.log("Ringkasan KPI terhitung (seed dummy):", JSON.stringify(metrics, null, 2));
}

main();
