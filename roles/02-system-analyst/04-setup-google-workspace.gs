/**
 * ============================================================================
 * ReqPR - WEB (Cluster 1 — PR: Request Publikasi yang Tercecer)
 * Google Workspace Provisioning & Automation Script
 * ============================================================================
 * Peran       : System Analyst (Christian Immanuel Valerio & Dewi Salsabila Ramadhani)
 * Versi Skema : 1.0.0 (Sinkron 1-ke-1 dengan web/src/types/reqpr.ts & constants.ts)
 * Runtime     : Google Apps Script V8
 *
 * Cara Menjalankan:
 *   1. Buka https://script.google.com menggunakan akun Google resmi tim PR.
 *   2. Buat proyek baru bernama "ReqPR - Setup & Otomasi Workspace".
 *   3. Salin seluruh isi file ini ke Code.gs, lalu simpan (Ctrl+S).
 *   4. Pilih fungsi `setupReqPRWorkspace` pada toolbar, lalu klik Run.
 *   5. Selesaikan dialog otorisasi dan salin ID/URL dari Execution Log.
 *
 * Fungsi Utama:
 *   - setupReqPRWorkspace()  : Provisioning Form, Spreadsheet 3 sheet, Drive, Proteksi & Trigger.
 *   - onFormSubmit(e)        : Auto-generate Ticket ID (REQ-YYYYMM-NNN), status default, timestamp.
 *   - onStatusChangeNotify(e): Validasi link GDrive saat Selesai, auto-timestamp ACC/Selesai,
 *                              kirim email F9 (MailApp), dan catat audit ke sheet Email_Log.
 * ============================================================================
 */

const CONFIG = Object.freeze({
  TIMEZONE: "Asia/Jakarta",
  SPREADSHEET_NAME: "ReqPR_Master",
  FORM_TITLE: "ReqPR - Formulir Request Publikasi & Desain",
  FORM_DESCRIPTION:
    "Formulir resmi pengajuan desain dan publikasi ke Tim PR. " +
    "Pastikan pengajuan memenuhi SLA lead time (Poster/Feed/Story: H-5 hari kerja; " +
    "Spanduk/Banner cetak: H-7 hari kerja; Paket Publikasi Lengkap: H-10 hari kerja) " +
    "dan izin Google Drive aset sudah disetel ke 'Anyone with the link - Viewer'.",
  ARCHIVE_FOLDER_NAME: "ReqPR - Arsip Hasil Desain",
  SHEET_MASTER: "Responses_Master",
  SHEET_KPI: "Rekap_KPI_Bulanan",
  SHEET_EMAIL_LOG: "Email_Log",
  HELPER_ROW_COUNT: 200,
  MASTER_SCAN_MAX_ROW: 1000,

  DIVISIONS: [
    "Event & Activation",
    "Research & Development (RnD)",
    "Learning & Training (LnT)",
    "Human Resource (HRD)",
    "External Relations",
    "Marketing & Sponsorship",
    "Finance & Operations",
    "Teknologi & Infrastruktur",
  ],

  MEDIA_FORMATS: [
    "Poster Acara (A3 / 4:5)",
    "Feed Instagram (4:5 / 1:1)",
    "Instagram Story (9:16)",
    "Spanduk / Banner (Landscape)",
    "Pengumuman Resmi (PDF / 4:5)",
    "Paket Publikasi Lengkap",
  ],

  REQUEST_STATUSES: [
    "Menunggu ACC",
    "Perlu Revisi Brief",
    "Diterima (ACC)",
    "Diproses",
    "Selesai",
  ],

  PR_DESIGNERS: [
    "Raka Mahendra",
    "Alya Putri Maharani",
    "Dimas Prakoso",
    "Keisha Aurelia",
  ],

  SOURCE_CHANNELS: ["ReqPR - WEB", "GForm Terintegrasi"],

  // Kontrak 20 kolom Responses_Master (A..T) — 1-ke-1 dengan DesignRequest (reqpr.ts)
  MASTER_HEADERS: [
    "Timestamp Submit",          // A (1)  submittedAt
    "Divisi Pengaju",            // B (2)  division
    "Nama Pemohon",              // C (3)  requesterName
    "Kontak Pemohon (WA/Chat)",  // D (4)  requesterContact [INTERNAL PR ONLY]
    "Email Pemohon",             // E (5)  requesterEmail   [INTERNAL PR ONLY]
    "Judul Materi / Acara",      // F (6)  title
    "Format Media",              // G (7)  mediaFormat
    "Ukuran & Rasio Spesifik",   // H (8)  dimensionsNote
    "Teks Wajib (Copywriting)",  // I (9)  copywriting
    "Link Aset Mentah (GDrive)", // J (10) assetDriveUrl
    "Tanggal Deadline",          // K (11) deadlineAt
    "Ticket ID",                 // L (12) ticketId
    "Status",                    // M (13) status
    "PR Notes",                  // N (14) prNotes
    "PIC Designer",              // O (15) picDesigner
    "Timestamp ACC",             // P (16) acceptedAt
    "Timestamp Selesai",         // Q (17) completedAt
    "Updated At",                // R (18) updatedAt
    "Link Hasil GDrive",         // S (19) gdriveResultUrl
    "Source Channel",            // T (20) sourceChannel
  ],

  // Kontrak 11 kolom Email_Log (A..K) — 1-ke-1 dengan EmailNotificationLog (reqpr.ts)
  EMAIL_LOG_HEADERS: [
    "ID Log",          // A (1)  id
    "Ticket ID",       // B (2)  ticketId
    "Nama Penerima",   // C (3)  recipientName
    "Email Penerima",  // D (4)  recipientEmail [INTERNAL PR ONLY]
    "Divisi",          // E (5)  division
    "Judul Materi",    // F (6)  title
    "Status Pemicu",   // G (7)  triggerStatus
    "Subjek Email",    // H (8)  subject
    "Ringkasan Isi",   // I (9)  bodyPreview
    "Waktu Terkirim",  // J (10) sentAt
    "Mode Pengiriman", // K (11) deliveryMode
  ],
});

// Indeks kolom berbasis 1 (1-based) untuk Responses_Master
const COL = Object.freeze({
  SUBMITTED_AT: 1,
  DIVISION: 2,
  REQUESTER_NAME: 3,
  REQUESTER_CONTACT: 4,
  REQUESTER_EMAIL: 5,
  TITLE: 6,
  MEDIA_FORMAT: 7,
  DIMENSIONS_NOTE: 8,
  COPYWRITING: 9,
  ASSET_DRIVE_URL: 10,
  DEADLINE_AT: 11,
  TICKET_ID: 12,
  STATUS: 13,
  PR_NOTES: 14,
  PIC_DESIGNER: 15,
  ACCEPTED_AT: 16,
  COMPLETED_AT: 17,
  UPDATED_AT: 18,
  GDRIVE_RESULT_URL: 19,
  SOURCE_CHANNEL: 20,
});

/**
 * ============================================================================
 * 1. PROVISIONING UTAMA WORKSPACE RESMI PR
 * ============================================================================
 * Membuat folder arsip Drive, Google Form bervalidasi lengkap, Google Sheets
 * ReqPR_Master (Responses_Master, Rekap_KPI_Bulanan, Email_Log), Protected
 * Ranges, dan Installable Triggers (onFormSubmit + onStatusChangeNotify).
 *
 * Catatan Privasi F7:
 *   Spreadsheet ReqPR_Master sengaja TIDAK dimasukkan ke dalam folder arsip
 *   hasil desain yang dibagikan ke pemohon agar kolom D (WA) & E (Email)
 *   tetap berstatus Restricted untuk Tim PR saja.
 */
function setupReqPRWorkspace() {
  const props = PropertiesService.getScriptProperties();

  // 1. Buat / ambil folder arsip Google Drive "ReqPR - Arsip Hasil Desain"
  const archiveFolder = getOrCreateDriveFolder_(CONFIG.ARCHIVE_FOLDER_NAME);
  const currentMonthTag = Utilities.formatDate(new Date(), CONFIG.TIMEZONE, "yyyy-MM");
  const monthlySubfolder = getOrCreateSubfolder_(archiveFolder, currentMonthTag);

  // 2. Buat Google Spreadsheet "ReqPR_Master"
  const ss = SpreadsheetApp.create(CONFIG.SPREADSHEET_NAME);
  ss.setSpreadsheetTimeZone(CONFIG.TIMEZONE);

  // 3. Buat Google Form bervalidasi lengkap (10 pertanyaan sesuai CreateRequestInput)
  const form = createValidatedReqPRForm_();

  // 4. Hubungkan Google Form ke Spreadsheet dan bentuk tab Responses_Master
  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
  SpreadsheetApp.flush();

  const masterSheet = configureResponsesMasterSheet_(ss);

  // 5. Bentuk sheet Rekap_KPI_Bulanan dengan rumus otomatis & proteksi
  const kpiSheet = buildRekapKpiSheet_(ss);

  // 6. Bentuk sheet Email_Log untuk audit notifikasi F9
  const emailLogSheet = buildEmailLogSheet_(ss);

  // Hapus sheet default kosong ("Sheet1" / "Lembar1") jika masih ada
  cleanupDefaultSheet_(ss, [
    masterSheet.getSheetId(),
    kpiSheet.getSheetId(),
    emailLogSheet.getSheetId(),
  ]);

  // 7. Terapkan Protected Ranges pada seluruh sheet
  applyProtectedRanges_(masterSheet, kpiSheet, emailLogSheet);

  // 8. Pasang Installable Triggers (idempoten, anti duplikasi)
  installReqPRTriggers_(ss);

  // 9. Simpan metadata ID ke Script Properties untuk maintenance & trigger
  props.setProperties({
    SPREADSHEET_ID: ss.getId(),
    SPREADSHEET_URL: ss.getUrl(),
    FORM_ID: form.getId(),
    FORM_PUBLISHED_URL: form.getPublishedUrl(),
    FORM_EDIT_URL: form.getEditUrl(),
    ARCHIVE_FOLDER_ID: archiveFolder.getId(),
    ARCHIVE_FOLDER_URL: archiveFolder.getUrl(),
    SETUP_COMPLETED_AT: new Date().toISOString(),
  });

  // 10. Cetak ringkasan siap salin untuk file .env ReqPR - WEB
  const summary = [
    "======================================================================",
    "SETUP WORKSPACE ReqPR - WEB BERHASIL",
    "======================================================================",
    "Spreadsheet Name           : " + CONFIG.SPREADSHEET_NAME,
    "GOOGLE_SHEETS_SPREADSHEET_ID=" + ss.getId(),
    "GOOGLE_SHEETS_TAB_NAME=" + CONFIG.SHEET_MASTER,
    "Spreadsheet URL (PR Only)  : " + ss.getUrl(),
    "----------------------------------------------------------------------",
    "NEXT_PUBLIC_GFORM_URL=" + form.getPublishedUrl(),
    "Google Form Edit URL       : " + form.getEditUrl(),
    "----------------------------------------------------------------------",
    "Folder Arsip Hasil Desain  : " + archiveFolder.getUrl(),
    "Subfolder Bulan Ini (" + currentMonthTag + "): " + monthlySubfolder.getUrl(),
    "----------------------------------------------------------------------",
    "Installable Triggers Aktif : onFormSubmit, onStatusChangeNotify",
    "Sisa Kuota MailApp Hari Ini: " + MailApp.getRemainingDailyQuota() + " email",
    "======================================================================",
  ].join("\n");

  Logger.log(summary);
  return {
    spreadsheetId: ss.getId(),
    spreadsheetUrl: ss.getUrl(),
    formPublishedUrl: form.getPublishedUrl(),
    formEditUrl: form.getEditUrl(),
    archiveFolderUrl: archiveFolder.getUrl(),
  };
}

/**
 * ============================================================================
 * 2. TRIGGER OTOMATIS SAAT FORM DISUBMIT (INSTALLABLE onFormSubmit)
 * ============================================================================
 * Menghasilkan Ticket ID unik (REQ-YYYYMM-NNN), menetapkan status default
 * "Menunggu ACC", mengisi Updated At, dan Source Channel ("GForm Terintegrasi").
 */
function onFormSubmit(e) {
  if (!e || !e.range) {
    Logger.log("[onFormSubmit] Event range tidak tersedia; melewati eksekusi.");
    return;
  }

  const sheet = e.range.getSheet();
  if (sheet.getName() !== CONFIG.SHEET_MASTER) {
    return;
  }

  const row = e.range.getRow();
  if (row < 2) {
    return;
  }

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) {
    Logger.log("[onFormSubmit] Gagal memperoleh ScriptLock pada baris " + row);
    throw new Error("Sistem sibuk saat membuat Ticket ID. Coba proses ulang baris " + row);
  }

  try {
    const now = new Date();
    const submittedVal = sheet.getRange(row, COL.SUBMITTED_AT).getValue();
    const submittedDate = submittedVal instanceof Date ? submittedVal : now;

    if (!(submittedVal instanceof Date)) {
      sheet.getRange(row, COL.SUBMITTED_AT).setValue(submittedDate);
    }

    const existingTicketId = String(sheet.getRange(row, COL.TICKET_ID).getValue() || "").trim();
    const ticketId = existingTicketId || generateNextTicketId_(sheet, submittedDate);

    const existingStatus = String(sheet.getRange(row, COL.STATUS).getValue() || "").trim();
    const status = existingStatus || "Menunggu ACC";

    const existingChannel = String(sheet.getRange(row, COL.SOURCE_CHANNEL).getValue() || "").trim();
    const sourceChannel = existingChannel || "GForm Terintegrasi";

    sheet.getRange(row, COL.TICKET_ID).setValue(ticketId);
    sheet.getRange(row, COL.STATUS).setValue(status);
    sheet.getRange(row, COL.UPDATED_AT).setValue(now);
    sheet.getRange(row, COL.SOURCE_CHANNEL).setValue(sourceChannel);

    // Pastikan format tanggal rapi pada baris baru
    sheet.getRange(row, COL.SUBMITTED_AT).setNumberFormat("yyyy-mm-dd hh:mm:ss");
    sheet.getRange(row, COL.DEADLINE_AT).setNumberFormat("yyyy-mm-dd");
    sheet.getRange(row, COL.UPDATED_AT).setNumberFormat("yyyy-mm-dd hh:mm:ss");

    Logger.log(
      "[onFormSubmit] Tiket " + ticketId + " dibuat di baris " + row + " (" + sourceChannel + ")."
    );
  } finally {
    lock.releaseLock();
  }
}

/**
 * ============================================================================
 * 3. TRIGGER NOTIFIKASI EMAIL F9 SAAT STATUS BERUBAH (INSTALLABLE onEdit)
 * ============================================================================
 * Wajib dipasang sebagai Installable Trigger (bukan simple onEdit) agar
 * memiliki izin MailApp.sendEmail.
 *
 * Catatan Integrasi Web:
 *   Edit via Google Sheets API dari Dashboard PR (ReqPR - WEB) tidak memicu
 *   onEdit Google Sheets; backend API menangani timestamp & email untuk edit
 *   dari web, sedangkan trigger ini menjaga sinkronisasi saat Tim PR mengedit
 *   langsung di Google Sheets.
 */
function onStatusChangeNotify(e) {
  if (!e || !e.range) {
    return;
  }

  const sheet = e.range.getSheet();
  if (sheet.getName() !== CONFIG.SHEET_MASTER) {
    return;
  }

  // Abaikan edit header atau multi-row paste massal
  const row = e.range.getRow();
  if (row < 2 || e.range.getNumRows() > 1) {
    return;
  }

  const editedCol = e.range.getColumn();
  const editablePrCols = [
    COL.STATUS,
    COL.PR_NOTES,
    COL.PIC_DESIGNER,
    COL.GDRIVE_RESULT_URL,
  ];
  if (editablePrCols.indexOf(editedCol) === -1) {
    return;
  }

  const now = new Date();
  sheet.getRange(row, COL.UPDATED_AT).setValue(now).setNumberFormat("yyyy-mm-dd hh:mm:ss");

  // Hanya jalankan workflow status & email jika kolom Status (M) yang berubah
  if (editedCol !== COL.STATUS) {
    return;
  }

  const newStatus = String(e.value !== undefined ? e.value : e.range.getValue()).trim();
  const oldStatus = e.oldValue ? String(e.oldValue).trim() : "";

  if (!newStatus || newStatus === oldStatus) {
    return;
  }

  const rowValues = sheet.getRange(row, 1, 1, CONFIG.MASTER_HEADERS.length).getValues()[0];
  const ticketId = String(rowValues[COL.TICKET_ID - 1] || "").trim();
  const division = String(rowValues[COL.DIVISION - 1] || "").trim();
  const requesterName = String(rowValues[COL.REQUESTER_NAME - 1] || "").trim();
  const requesterEmail = String(rowValues[COL.REQUESTER_EMAIL - 1] || "").trim();
  const title = String(rowValues[COL.TITLE - 1] || "").trim();
  const prNotes = String(rowValues[COL.PR_NOTES - 1] || "").trim();
  const acceptedAt = rowValues[COL.ACCEPTED_AT - 1];
  const completedAt = rowValues[COL.COMPLETED_AT - 1];
  const gdriveResultUrl = String(rowValues[COL.GDRIVE_RESULT_URL - 1] || "").trim();

  if (!ticketId) {
    safeToast_(
      sheet.getParent(),
      "Baris " + row + " belum memiliki Ticket ID. Pastikan data disubmit lewat form/web.",
      "Peringatan ReqPR"
    );
    return;
  }

  // Pengingat non-blocking bila status Perlu Revisi Brief tanpa PR Notes
  if (newStatus === "Perlu Revisi Brief" && !prNotes) {
    safeToast_(
      sheet.getParent(),
      "Mohon isi kolom 'PR Notes' (Kolom N) dengan detail kekurangan brief agar pemohon tahu apa yang perlu diperbaiki.",
      "Catatan Revisi Diperlukan"
    );
    return;
  }

  // Gate KPI #3: status Selesai WAJIB memiliki Link Hasil GDrive valid
  if (newStatus === "Selesai") {
    const isValidDrive = /^https:\/\/drive\.google\.com\/.+/.test(gdriveResultUrl);
    if (!isValidDrive) {
      const revertStatus = oldStatus || "Diproses";
      sheet.getRange(row, COL.STATUS).setValue(revertStatus);
      safeAlert_(
        "Status tidak dapat diubah ke 'Selesai'!\n\n" +
          "Kolom 'Link Hasil GDrive' (Kolom S) wajib diisi tautan valid yang diawali " +
          "https://drive.google.com/ terlebih dahulu (Target KPI #3 = 100%).\n\n" +
          "Status dikembalikan ke: " + revertStatus
      );
      return;
    }

    if (!completedAt) {
      sheet
        .getRange(row, COL.COMPLETED_AT)
        .setValue(now)
        .setNumberFormat("yyyy-mm-dd hh:mm:ss");
    }

    sendAndLogStatusEmail_(sheet.getParent(), {
      ticketId: ticketId,
      recipientName: requesterName,
      recipientEmail: requesterEmail,
      division: division,
      title: title,
      triggerStatus: "Selesai",
      prNotes: prNotes,
      gdriveResultUrl: gdriveResultUrl,
      sentAt: now,
    });
    return;
  }

  // Status Diterima (ACC): catat Timestamp ACC sekali + kirim email F9
  if (newStatus === "Diterima (ACC)") {
    if (!acceptedAt) {
      sheet
        .getRange(row, COL.ACCEPTED_AT)
        .setValue(now)
        .setNumberFormat("yyyy-mm-dd hh:mm:ss");
    }

    sendAndLogStatusEmail_(sheet.getParent(), {
      ticketId: ticketId,
      recipientName: requesterName,
      recipientEmail: requesterEmail,
      division: division,
      title: title,
      triggerStatus: "Diterima (ACC)",
      prNotes: prNotes,
      gdriveResultUrl: "",
      sentAt: now,
    });
  }
}

/**
 * ============================================================================
 * 4. FUNGSI UTILITAS PEMELIHARAAN (OPSIONAL UNTUK ADMIN PR)
 * ============================================================================
 */

/**
 * Memasang ulang Installable Triggers bila suatu saat terhapus secara tidak sengaja.
 */
function reinstallTriggers() {
  const ssId = PropertiesService.getScriptProperties().getProperty("SPREADSHEET_ID");
  if (!ssId) {
    throw new Error("SPREADSHEET_ID belum tersimpan. Jalankan setupReqPRWorkspace() terlebih dahulu.");
  }
  const ss = SpreadsheetApp.openById(ssId);
  installReqPRTriggers_(ss);
  Logger.log("Installable triggers berhasil dipasang ulang untuk Spreadsheet ID: " + ssId);
}

/**
 * Mengecek sisa kuota pengiriman email MailApp hari ini.
 */
function checkMailQuota() {
  const remaining = MailApp.getRemainingDailyQuota();
  Logger.log("Sisa kuota email MailApp hari ini: " + remaining);
  return remaining;
}

/**
 * ============================================================================
 * 5. HELPER INTERNAL (PRIVATE)
 * ============================================================================
 */

function createValidatedReqPRForm_() {
  const form = FormApp.create(CONFIG.FORM_TITLE);
  form.setDescription(CONFIG.FORM_DESCRIPTION);
  // Email dikumpulkan via pertanyaan tervalidasi Q4 agar urutan kolom B..K deterministik
  form.setCollectEmail(false);
  form.setAllowResponseEdits(false);
  form.setProgressBar(true);
  form.setConfirmationMessage(
    "Terima kasih! Request publikasi Anda telah masuk ke antrean resmi Tim PR dengan status " +
      "'Menunggu ACC'. Nomor tiket (REQ-YYYYMM-NNN) telah diterbitkan otomatis; pantau progresnya " +
      "di halaman Cek Status Antrean ReqPR - WEB dan nantikan email notifikasi saat ACC/Selesai."
  );

  // Q1 (Col B): Divisi Pengaju
  form
    .addListItem()
    .setTitle("Divisi Pengaju")
    .setHelpText("Pilih divisi resmi yang mengajukan materi publikasi.")
    .setChoiceValues(CONFIG.DIVISIONS)
    .setRequired(true);

  // Q2 (Col C): Nama Pemohon
  const nameValidation = FormApp.createTextValidation()
    .requireTextLengthGreaterThanOrEqualTo(2)
    .setHelpText("Masukkan nama lengkap pemohon (minimal 2 karakter).")
    .build();
  form
    .addTextItem()
    .setTitle("Nama Pemohon")
    .setHelpText("Nama lengkap PIC yang dapat dihubungi terkait brief ini.")
    .setValidation(nameValidation)
    .setRequired(true);

  // Q3 (Col D): Kontak Pemohon (WA/Chat) [Internal PR Only]
  const contactValidation = FormApp.createTextValidation()
    .requireTextMatchesPattern("^(\\+62|62|08)[0-9\\-\\s]{7,16}$|^@[A-Za-z0-9._]{3,32}$")
    .setHelpText("Isi nomor WhatsApp (misal 0812-8841-2201) atau username chat (@username).")
    .build();
  form
    .addTextItem()
    .setTitle("Kontak Pemohon (WA/Chat)")
    .setHelpText("Hanya terlihat oleh Tim PR internal; tidak akan ditampilkan di halaman antrean publik.")
    .setValidation(contactValidation)
    .setRequired(true);

  // Q4 (Col E): Email Pemohon [Internal PR Only]
  const emailValidation = FormApp.createTextValidation()
    .requireTextIsEmail()
    .setHelpText("Masukkan alamat email aktif untuk menerima notifikasi otomatis ACC & Selesai.")
    .build();
  form
    .addTextItem()
    .setTitle("Email Pemohon")
    .setHelpText("Digunakan untuk notifikasi email otomatis (F9); tidak ditampilkan di halaman publik.")
    .setValidation(emailValidation)
    .setRequired(true);

  // Q5 (Col F): Judul Materi / Acara
  const titleValidation = FormApp.createTextValidation()
    .requireTextLengthGreaterThanOrEqualTo(5)
    .setHelpText("Judul minimal 5 karakter dan mencerminkan nama kegiatan/materi.")
    .build();
  form
    .addTextItem()
    .setTitle("Judul Materi / Acara")
    .setHelpText("Contoh: Poster Seminar Nasional AI & Product Engineering")
    .setValidation(titleValidation)
    .setRequired(true);

  // Q6 (Col G): Format Media
  form
    .addListItem()
    .setTitle("Format Media")
    .setHelpText("Pilih jenis media utama sesuai kebutuhan publikasi.")
    .setChoiceValues(CONFIG.MEDIA_FORMATS)
    .setRequired(true);

  // Q7 (Col H): Ukuran & Rasio Spesifik
  const dimValidation = FormApp.createTextValidation()
    .requireTextLengthGreaterThanOrEqualTo(3)
    .setHelpText("Tuliskan dimensi piksel/cm/kertas atau rasio secara jelas.")
    .build();
  form
    .addTextItem()
    .setTitle("Ukuran & Rasio Spesifik")
    .setHelpText("Contoh: A3 cetak 300 DPI + IG Feed 4:5 (1080x1350px) atau 5 slide carousel 4:5.")
    .setValidation(dimValidation)
    .setRequired(true);

  // Q8 (Col I): Teks Wajib (Copywriting)
  const copyValidation = FormApp.createParagraphTextValidation()
    .requireTextLengthGreaterThanOrEqualTo(15)
    .setHelpText("Tulis copywriting final minimal 15 karakter tanpa kata 'menyusul' atau 'TBD'.")
    .build();
  form
    .addParagraphTextItem()
    .setTitle("Teks Wajib (Copywriting)")
    .setHelpText(
      "Cantumkan teks final lengkap: Headline, Tanggal & Jam (WIB), Lokasi/Platform, Pembicara/Benefit, dan CTA/Link Pendaftaran."
    )
    .setValidation(copyValidation)
    .setRequired(true);

  // Q9 (Col J): Link Aset Mentah (GDrive) — Opsional
  const driveUrlValidation = FormApp.createTextValidation()
    .requireTextMatchesPattern("^https://(drive|docs)\\.google\\.com/.*$")
    .setHelpText("Harus berupa tautan valid Google Drive/Docs (diawali https://drive.google.com/).")
    .build();
  form
    .addTextItem()
    .setTitle("Link Aset Mentah (GDrive)")
    .setHelpText(
      "Opsional bila tidak perlu foto/logo eksternal. Jika diisi, wajib atur akses ke 'Anyone with the link - Viewer'."
    )
    .setValidation(driveUrlValidation)
    .setRequired(false);

  // Q10 (Col K): Tanggal Deadline
  form
    .addDateItem()
    .setTitle("Tanggal Deadline")
    .setHelpText(
      "Patuhi SLA: minimal H-5 hari kerja (Poster/Feed/Story), H-7 hari kerja (Spanduk/Banner cetak), atau H-10 hari kerja (Paket Lengkap)."
    )
    .setRequired(true);

  return form;
}

function configureResponsesMasterSheet_(ss) {
  const sheets = ss.getSheets();
  let masterSheet = null;

  for (let i = 0; i < sheets.length; i++) {
    if (sheets[i].getFormUrl()) {
      masterSheet = sheets[i];
      break;
    }
  }
  if (!masterSheet) {
    masterSheet = ss.insertSheet(CONFIG.SHEET_MASTER);
  } else {
    masterSheet.setName(CONFIG.SHEET_MASTER);
  }

  // Pastikan jumlah kolom minimal 20 (A..T)
  if (masterSheet.getMaxColumns() < CONFIG.MASTER_HEADERS.length) {
    masterSheet.insertColumnsAfter(
      masterSheet.getMaxColumns(),
      CONFIG.MASTER_HEADERS.length - masterSheet.getMaxColumns()
    );
  }

  // Set seluruh 20 header baku (A1 = Timestamp Submit, B1:K1 = Form Q1..Q10, L1:T1 = Operasional PR)
  const headerRange = masterSheet.getRange(1, 1, 1, CONFIG.MASTER_HEADERS.length);
  headerRange.setValues([CONFIG.MASTER_HEADERS]);
  headerRange
    .setBackground("#1E3A8A")
    .setFontColor("#FFFFFF")
    .setFontWeight("bold")
    .setHorizontalAlignment("center")
    .setVerticalAlignment("middle")
    .setWrap(true);
  masterSheet.setRowHeight(1, 34);
  masterSheet.setFrozenRows(1);

  // Format kolom tanggal & waktu untuk baris 2..1000
  const maxRows = Math.min(masterSheet.getMaxRows(), CONFIG.MASTER_SCAN_MAX_ROW);
  const dataRowCount = Math.max(1, maxRows - 1);
  masterSheet.getRange(2, COL.SUBMITTED_AT, dataRowCount, 1).setNumberFormat("yyyy-mm-dd hh:mm:ss");
  masterSheet.getRange(2, COL.DEADLINE_AT, dataRowCount, 1).setNumberFormat("yyyy-mm-dd");
  masterSheet.getRange(2, COL.ACCEPTED_AT, dataRowCount, 1).setNumberFormat("yyyy-mm-dd hh:mm:ss");
  masterSheet.getRange(2, COL.COMPLETED_AT, dataRowCount, 1).setNumberFormat("yyyy-mm-dd hh:mm:ss");
  masterSheet.getRange(2, COL.UPDATED_AT, dataRowCount, 1).setNumberFormat("yyyy-mm-dd hh:mm:ss");

  // Data Validation Dropdown: Status (M), PIC Designer (O), Source Channel (T)
  const statusRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(CONFIG.REQUEST_STATUSES, true)
    .setAllowInvalid(false)
    .setHelpText("Pilih salah satu dari 5 status baku ReqPR.")
    .build();
  masterSheet.getRange(2, COL.STATUS, dataRowCount, 1).setDataValidation(statusRule);

  const picRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(CONFIG.PR_DESIGNERS, true)
    .setAllowInvalid(true)
    .setHelpText("Pilih PIC Designer dari daftar tim PR.")
    .build();
  masterSheet.getRange(2, COL.PIC_DESIGNER, dataRowCount, 1).setDataValidation(picRule);

  const channelRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(CONFIG.SOURCE_CHANNELS, true)
    .setAllowInvalid(false)
    .build();
  masterSheet.getRange(2, COL.SOURCE_CHANNEL, dataRowCount, 1).setDataValidation(channelRule);

  // Conditional Formatting warna status WCAG AA (selaras STATUS_META di constants.ts)
  const statusColRange = masterSheet.getRange(2, COL.STATUS, dataRowCount, 1);
  const statusStyles = [
    { text: "Menunggu ACC", bg: "#FEF3C7", fg: "#92400E" },
    { text: "Perlu Revisi Brief", bg: "#FEE2E2", fg: "#991B1B" },
    { text: "Diterima (ACC)", bg: "#DBEAFE", fg: "#1E40AF" },
    { text: "Diproses", bg: "#E0F2FE", fg: "#075985" },
    { text: "Selesai", bg: "#DCFCE7", fg: "#166534" },
  ];
  const cfRules = statusStyles.map(function (st) {
    return SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(st.text)
      .setBackground(st.bg)
      .setFontColor(st.fg)
      .setBold(true)
      .setRanges([statusColRange])
      .build();
  });
  masterSheet.setConditionalFormatRules(cfRules);

  // Lebar kolom proporsional (A..T)
  const colWidths = [
    165, 195, 155, 155, 195,
    255, 195, 225, 320, 240,
    120, 145, 155, 290, 155,
    165, 165, 165, 250, 150,
  ];
  colWidths.forEach(function (w, idx) {
    masterSheet.setColumnWidth(idx + 1, w);
  });

  // Aktifkan filter pada baris header
  if (!masterSheet.getFilter()) {
    masterSheet.getRange(1, 1, 1, CONFIG.MASTER_HEADERS.length).createFilter();
  }

  return masterSheet;
}

function buildRekapKpiSheet_(ss) {
  let kpiSheet = ss.getSheetByName(CONFIG.SHEET_KPI);
  if (kpiSheet) {
    kpiSheet.clear();
  } else {
    kpiSheet = ss.insertSheet(CONFIG.SHEET_KPI);
  }

  const m = CONFIG.SHEET_MASTER;
  const helperStartRow = 44;
  const helperEndRow = helperStartRow + CONFIG.HELPER_ROW_COUNT - 1; // 243

  // Judul & Input Audit Shadow Request
  kpiSheet.getRange("A1").setValue("REKAP KPI BULANAN — ReqPR - WEB (Cluster 1 PR)").setFontSize(13).setFontWeight("bold");
  kpiSheet.getRange("A2").setValue("Terhubung otomatis ke sheet Responses_Master. Jangan mengubah sel berumus.");

  kpiSheet.getRange("A4").setValue("Input Audit Manual — Request Jalur Informal (WA/LINE di luar sistem)").setFontWeight("bold");
  kpiSheet.getRange("C4").setValue(0).setBackground("#FEF9C3").setHorizontalAlignment("center").setNumberFormat("#,##0");
  kpiSheet.getRange("D4").setValue("Diisi Koordinator PR saat audit bulanan (0 jika nihil)");

  // Blok 1: 3 KPI Utama + KPI Pendukung (Baris 6..12)
  kpiSheet.getRange("A6:F6").setValues([[
    "Kode KPI", "Indikator Kinerja", "Nilai Aktual", "Target", "Status Capaian", "Keterangan",
  ]]).setBackground("#1E3A8A").setFontColor("#FFFFFF").setFontWeight("bold");

  const kpiRows = [
    [
      "KPI 1",
      "Persentase Request Masuk via ReqPR - WEB",
      '=IFERROR(COUNTIF(' + m + '!T2:T1000,"ReqPR - WEB")/(COUNTA(' + m + '!L2:L1000)+$C$4),0)',
      ">= 95%",
      '=IF(COUNTA(' + m + '!L2:L1000)=0,"BELUM ADA DATA",IF(C7>=0.95,"TERCAPAI","PERLU PERBAIKAN"))',
      '=COUNTIF(' + m + '!T2:T1000,"ReqPR - WEB")&" dari "&(COUNTA(' + m + '!L2:L1000)+$C$4)&" total request"',
    ],
    [
      "KPI 2a",
      "Median Waktu Submit -> ACC (Jam Kerja 09.00-17.00 WIB)",
      "=IFERROR(MEDIAN(D" + helperStartRow + ":D" + helperEndRow + "),0)",
      "<= 12 jam kerja",
      '=IF(COUNT(D' + helperStartRow + ':D' + helperEndRow + ')=0,"BELUM ADA ACC",IF(C8<=12,"TERCAPAI","PERLU PERBAIKAN"))',
      '="Basis "&COUNT(D' + helperStartRow + ':D' + helperEndRow + ')&" tiket ter-ACC (Senin-Jumat 09.00-17.00)"',
    ],
    [
      "KPI 2b",
      "Proporsi Brief ACC dalam <= 12 Jam Kerja",
      '=IFERROR(COUNTIFS(D' + helperStartRow + ':D' + helperEndRow + ',"<=12",D' + helperStartRow + ':D' + helperEndRow + ',">=0")/COUNT(D' + helperStartRow + ':D' + helperEndRow + '),0)',
      ">= 90%",
      '=IF(COUNT(D' + helperStartRow + ':D' + helperEndRow + ')=0,"BELUM ADA ACC",IF(AND(C8<=12,C9>=0.9),"TERCAPAI","PERLU PERBAIKAN"))',
      '=COUNTIFS(D' + helperStartRow + ':D' + helperEndRow + ',"<=12",D' + helperStartRow + ':D' + helperEndRow + ',">=0")&" dari "&COUNT(D' + helperStartRow + ':D' + helperEndRow + ')&" tiket ACC <= 12 jam kerja"',
    ],
    [
      "KPI 2c",
      "Median Waktu Submit -> ACC (Jam Kalender / Elapsed)",
      "=IFERROR(MEDIAN(C" + helperStartRow + ":C" + helperEndRow + "),0)",
      "Pembanding",
      "MONITORING",
      "Selisih waktu kalender penuh (termasuk malam & akhir pekan)",
    ],
    [
      "KPI 3",
      "Rasio Tiket Selesai dengan Link Hasil GDrive Valid",
      '=IFERROR(COUNTIFS(' + m + '!M2:M1000,"Selesai",' + m + '!S2:S1000,"https://drive.google.com/*")/COUNTIF(' + m + '!M2:M1000,"Selesai"),0)',
      "100%",
      '=IF(COUNTIF(' + m + '!M2:M1000,"Selesai")=0,"BELUM ADA SELESAI",IF(C11>=1,"TERCAPAI","PERLU PERBAIKAN"))',
      '=COUNTIFS(' + m + '!M2:M1000,"Selesai",' + m + '!S2:S1000,"https://drive.google.com/*")&" dari "&COUNTIF(' + m + '!M2:M1000,"Selesai")&" tiket Selesai"',
    ],
    [
      "KPI +",
      "Ketepatan Waktu Penyelesaian (On-Time Completion Rate)",
      "=IFERROR(SUM(E" + helperStartRow + ":E" + helperEndRow + ")/COUNT(E" + helperStartRow + ":E" + helperEndRow + "),0)",
      "Monitoring",
      "MONITORING",
      '=SUM(E' + helperStartRow + ':E' + helperEndRow + ')&" tepat waktu dari "&COUNT(E' + helperStartRow + ':E' + helperEndRow + ')&" tiket Selesai"',
    ],
  ];
  kpiSheet.getRange("A7:F12").setValues(kpiRows);
  kpiSheet.getRange("C7").setNumberFormat("0.00%");
  kpiSheet.getRange("C8").setNumberFormat('0.00" jam"');
  kpiSheet.getRange("C9").setNumberFormat("0.00%");
  kpiSheet.getRange("C10").setNumberFormat('0.00" jam"');
  kpiSheet.getRange("C11:C12").setNumberFormat("0.00%");

  // Blok 2: Distribusi Status (Baris 14..21)
  kpiSheet.getRange("A14").setValue("DISTRIBUSI TIKET PER STATUS").setFontWeight("bold");
  kpiSheet.getRange("A15:C15").setValues([["Status", "Jumlah Tiket", "Persentase"]])
    .setBackground("#334155").setFontColor("#FFFFFF").setFontWeight("bold");
  const statusRows = CONFIG.REQUEST_STATUSES.map(function (st, idx) {
    const r = 16 + idx;
    return [
      st,
      "=COUNTIF(" + m + "!$M$2:$M$1000,A" + r + ")",
      "=IFERROR(B" + r + "/COUNTA(" + m + "!$L$2:$L$1000),0)",
    ];
  });
  kpiSheet.getRange("A16:C20").setValues(statusRows);
  kpiSheet.getRange("A21:C21").setValues([["Total Tiket", "=SUM(B16:B20)", "=SUM(C16:C20)"]]).setFontWeight("bold");
  kpiSheet.getRange("C16:C21").setNumberFormat("0.00%");

  // Blok 3: Breakdown Per Divisi (Baris 23..32)
  kpiSheet.getRange("A23").setValue("REKAP PER DIVISI").setFontWeight("bold");
  kpiSheet.getRange("A24:D24").setValues([["Divisi", "Total Request", "Selesai", "Sedang Berjalan"]])
    .setBackground("#334155").setFontColor("#FFFFFF").setFontWeight("bold");
  const divRows = CONFIG.DIVISIONS.map(function (div, idx) {
    const r = 25 + idx;
    return [
      div,
      "=COUNTIF(" + m + "!$B$2:$B$1000,A" + r + ")",
      '=COUNTIFS(' + m + '!$B$2:$B$1000,A' + r + ',' + m + '!$M$2:$M$1000,"Selesai")',
      "=B" + r + "-C" + r,
    ];
  });
  kpiSheet.getRange("A25:D32").setValues(divRows);

  // Blok 4: Beban Kerja PIC Designer (Baris 34..40)
  kpiSheet.getRange("A34").setValue("BEBAN KERJA PER PIC DESIGNER").setFontWeight("bold");
  kpiSheet.getRange("A35:D35").setValues([["PIC Designer", "Aktif (ACC/Diproses)", "Selesai", "Total Ditugaskan"]])
    .setBackground("#334155").setFontColor("#FFFFFF").setFontWeight("bold");
  const picRows = CONFIG.PR_DESIGNERS.map(function (pic, idx) {
    const r = 36 + idx;
    return [
      pic,
      '=COUNTIFS(' + m + '!$O$2:$O$1000,A' + r + ',' + m + '!$M$2:$M$1000,"Diterima (ACC)")+COUNTIFS(' + m + '!$O$2:$O$1000,A' + r + ',' + m + '!$M$2:$M$1000,"Diproses")',
      '=COUNTIFS(' + m + '!$O$2:$O$1000,A' + r + ',' + m + '!$M$2:$M$1000,"Selesai")',
      "=COUNTIF(" + m + "!$O$2:$O$1000,A" + r + ")",
    ];
  });
  picRows.push([
    "Belum Ditugaskan",
    '=COUNTIFS(' + m + '!$L$2:$L$1000,"<>",' + m + '!$O$2:$O$1000,"",' + m + '!$M$2:$M$1000,"<>Selesai")',
    '=COUNTIFS(' + m + '!$L$2:$L$1000,"<>",' + m + '!$O$2:$O$1000,"",' + m + '!$M$2:$M$1000,"Selesai")',
    '=COUNTIFS(' + m + '!$L$2:$L$1000,"<>",' + m + '!$O$2:$O$1000,"")',
  ]);
  kpiSheet.getRange("A36:D40").setValues(picRows);

  // Blok 5: Tabel Helper Durasi Triage & On-Time (Baris 42..243 — Non-Array, Kompatibel Excel & Sheets)
  kpiSheet.getRange("A42").setValue("TABEL HELPER KALKULASI DURASI & ON-TIME (OTOMATIS — JANGAN DIUBAH)").setFontWeight("bold");
  kpiSheet.getRange("A43:E43").setValues([[
    "Baris Master", "Ticket ID", "Durasi Triage Kalender (Jam)", "Durasi Triage Jam Kerja (Jam)", "On-Time (1=Ya, 0=Telat)",
  ]]).setBackground("#475569").setFontColor("#FFFFFF").setFontWeight("bold");

  const helperFormulas = [];
  for (let i = 0; i < CONFIG.HELPER_ROW_COUNT; i++) {
    const mRow = i + 2;
    const calFormula =
      "=IF(AND(ISNUMBER(" + m + "!A" + mRow + "),ISNUMBER(" + m + "!P" + mRow + "))," +
      "ROUND((" + m + "!P" + mRow + "-" + m + "!A" + mRow + ")*24,2),\"\")";
    const workFormula =
      "=IF(AND(ISNUMBER(" + m + "!A" + mRow + "),ISNUMBER(" + m + "!P" + mRow + "))," +
      "ROUND(MAX(0,((NETWORKDAYS.INTL(INT(" + m + "!A" + mRow + "),INT(" + m + "!P" + mRow + "),1)-1)*(17/24-9/24)" +
      "+IF(NETWORKDAYS.INTL(INT(" + m + "!P" + mRow + "),INT(" + m + "!P" + mRow + "),1),MEDIAN(MOD(" + m + "!P" + mRow + ",1),9/24,17/24),17/24)" +
      "-IF(NETWORKDAYS.INTL(INT(" + m + "!A" + mRow + "),INT(" + m + "!A" + mRow + "),1),MEDIAN(MOD(" + m + "!A" + mRow + ",1),9/24,17/24),9/24))*24),2),\"\")";
    const onTimeFormula =
      '=IF(AND(' + m + '!M' + mRow + '="Selesai",ISNUMBER(' + m + '!Q' + mRow + '),ISNUMBER(' + m + '!K' + mRow + ')),' +
      'IF(INT(' + m + '!Q' + mRow + ')<=INT(' + m + '!K' + mRow + '),1,0),"")';

    helperFormulas.push([mRow, "=" + m + "!L" + mRow, calFormula, workFormula, onTimeFormula]);
  }
  kpiSheet.getRange(helperStartRow, 1, CONFIG.HELPER_ROW_COUNT, 5).setValues(helperFormulas);
  kpiSheet.getRange(helperStartRow, 3, CONFIG.HELPER_ROW_COUNT, 2).setNumberFormat("0.00");

  // Lebar kolom rapi
  const widths = [180, 340, 175, 185, 175, 340];
  widths.forEach(function (w, idx) {
    kpiSheet.setColumnWidth(idx + 1, w);
  });

  return kpiSheet;
}

function buildEmailLogSheet_(ss) {
  let logSheet = ss.getSheetByName(CONFIG.SHEET_EMAIL_LOG);
  if (logSheet) {
    logSheet.clear();
  } else {
    logSheet = ss.insertSheet(CONFIG.SHEET_EMAIL_LOG);
  }

  const headerRange = logSheet.getRange(1, 1, 1, CONFIG.EMAIL_LOG_HEADERS.length);
  headerRange.setValues([CONFIG.EMAIL_LOG_HEADERS]);
  headerRange
    .setBackground("#0F172A")
    .setFontColor("#FFFFFF")
    .setFontWeight("bold")
    .setHorizontalAlignment("center")
    .setVerticalAlignment("middle")
    .setWrap(true);
  logSheet.setRowHeight(1, 32);
  logSheet.setFrozenRows(1);

  const maxRows = Math.max(1, Math.min(logSheet.getMaxRows(), 1000) - 1);
  logSheet.getRange(2, 10, maxRows, 1).setNumberFormat("yyyy-mm-dd hh:mm:ss");

  const widths = [150, 145, 165, 210, 190, 240, 145, 290, 380, 165, 130];
  widths.forEach(function (w, idx) {
    logSheet.setColumnWidth(idx + 1, w);
  });

  if (!logSheet.getFilter()) {
    headerRange.createFilter();
  }

  return logSheet;
}

function applyProtectedRanges_(masterSheet, kpiSheet, emailLogSheet) {
  // Hapus proteksi lama agar idempoten
  [masterSheet, kpiSheet, emailLogSheet].forEach(function (sh) {
    sh.getProtections(SpreadsheetApp.ProtectionType.RANGE).forEach(function (p) { p.remove(); });
    sh.getProtections(SpreadsheetApp.ProtectionType.SHEET).forEach(function (p) { p.remove(); });
  });

  // 1. Kunci ketat header Responses_Master!A1:T1
  lockStrict_(
    masterSheet.getRange(1, 1, 1, CONFIG.MASTER_HEADERS.length),
    "ReqPR Lock — Header Baku Responses_Master (Jangan Diubah)"
  );

  // 2. Kunci ketat kolom sistem (L: Ticket ID, P:R Timestamps, T: Source Channel)
  lockStrict_(masterSheet.getRange("L2:L1000"), "ReqPR Lock — Ticket ID Otomatis");
  lockStrict_(masterSheet.getRange("P2:R1000"), "ReqPR Lock — Timestamp ACC/Selesai/Updated");
  lockStrict_(masterSheet.getRange("T2:T1000"), "ReqPR Lock — Source Channel Otomatis");

  // 3. Warning-only pada kolom brief awal pemohon (A2:K1000)
  masterSheet
    .getRange("A2:K1000")
    .protect()
    .setDescription("ReqPR Warning — Data Brief Asli Pemohon")
    .setWarningOnly(true);

  // 4. Kunci ketat sheet Rekap_KPI_Bulanan kecuali sel input manual C4 (Shadow Requests)
  const kpiProt = kpiSheet
    .protect()
    .setDescription("ReqPR Lock — Rumus Rekap KPI Bulanan")
    .setUnprotectedRanges([kpiSheet.getRange("C4")]);
  restrictProtectionToOwner_(kpiProt);

  // 5. Kunci ketat sheet Email_Log (append-only oleh Apps Script / API)
  const logProt = emailLogSheet
    .protect()
    .setDescription("ReqPR Lock — Audit Trail Email_Log F9");
  restrictProtectionToOwner_(logProt);
}

function lockStrict_(range, description) {
  const prot = range.protect().setDescription(description);
  restrictProtectionToOwner_(prot);
}

function restrictProtectionToOwner_(protection) {
  const me = Session.getEffectiveUser();
  protection.addEditor(me);
  protection.removeEditors(protection.getEditors());
  if (protection.canDomainEdit()) {
    protection.setDomainEdit(false);
  }
}

function installReqPRTriggers_(ss) {
  const targetFunctions = ["onFormSubmit", "onStatusChangeNotify"];
  ScriptApp.getProjectTriggers().forEach(function (trigger) {
    if (targetFunctions.indexOf(trigger.getHandlerFunction()) !== -1) {
      ScriptApp.deleteTrigger(trigger);
    }
  });

  ScriptApp.newTrigger("onFormSubmit")
    .forSpreadsheet(ss)
    .onFormSubmit()
    .create();

  ScriptApp.newTrigger("onStatusChangeNotify")
    .forSpreadsheet(ss)
    .onEdit()
    .create();
}

function generateNextTicketId_(sheet, referenceDate) {
  const yyyymm = Utilities.formatDate(referenceDate, CONFIG.TIMEZONE, "yyyyMM");
  const prefix = "REQ-" + yyyymm + "-";
  const lastRow = sheet.getLastRow();
  let maxSeq = 0;

  if (lastRow >= 2) {
    const existingIds = sheet.getRange(2, COL.TICKET_ID, lastRow - 1, 1).getValues();
    for (let i = 0; i < existingIds.length; i++) {
      const val = String(existingIds[i][0] || "").trim();
      if (val.indexOf(prefix) === 0) {
        const seq = parseInt(val.substring(prefix.length), 10);
        if (!isNaN(seq) && seq > maxSeq) {
          maxSeq = seq;
        }
      }
    }
  }

  const nextSeq = String(maxSeq + 1).padStart(3, "0");
  return prefix + nextSeq;
}

function sendAndLogStatusEmail_(ss, payload) {
  const logSheet = ss.getSheetByName(CONFIG.SHEET_EMAIL_LOG);
  if (!logSheet) {
    Logger.log("[Email F9] Sheet Email_Log tidak ditemukan.");
    return;
  }

  // Cek idempoten agar tidak mengirim email ganda untuk (ticketId, triggerStatus) yang sama
  if (hasEmailAlreadyLogged_(logSheet, payload.ticketId, payload.triggerStatus)) {
    Logger.log(
      "[Email F9] Melewati pengiriman ganda untuk " +
        payload.ticketId + " (" + payload.triggerStatus + ")."
    );
    return;
  }

  if (!payload.recipientEmail || payload.recipientEmail.indexOf("@") === -1) {
    Logger.log("[Email F9] Email penerima tidak valid untuk tiket " + payload.ticketId);
    return;
  }

  const isDone = payload.triggerStatus === "Selesai";
  const subject = isDone
    ? "[ReqPR - WEB] Desain Selesai: " + payload.ticketId
    : "[ReqPR - WEB] Request Diterima (ACC): " + payload.ticketId;

  const bodyLines = isDone
    ? [
        "Halo " + payload.recipientName + ",",
        "",
        "Permintaan desain Anda '" + payload.title + "' (" + payload.ticketId + ") telah SELESAI.",
        "Silakan unduh file final melalui tautan Google Drive resmi Tim PR berikut:",
        payload.gdriveResultUrl,
        payload.prNotes ? "\nCatatan Tim PR:\n" + payload.prNotes : "",
        "",
        "Terima kasih telah mengajukan request melalui ReqPR - WEB.",
        "— Tim Public Relations (PR)",
      ]
    : [
        "Halo " + payload.recipientName + ",",
        "",
        "Permintaan desain Anda '" + payload.title + "' (" + payload.ticketId + ") telah DITERIMA (ACC) oleh Tim PR dan masuk ke antrean produksi.",
        payload.prNotes ? "\nCatatan Tim PR:\n" + payload.prNotes : "",
        "",
        "Anda dapat memantau progres pengerjaan sewaktu-waktu melalui halaman Cek Status Antrean di ReqPR - WEB.",
        "— Tim Public Relations (PR)",
      ];

  const fullBody = bodyLines.filter(function (line) { return line !== null; }).join("\n");
  const bodyPreview = isDone
    ? "Halo " + payload.recipientName + ", permintaan desain '" + payload.title +
      "' telah Selesai. Unduh file final di Google Drive: " + payload.gdriveResultUrl
    : "Halo " + payload.recipientName + ", permintaan desain '" + payload.title +
      "' telah Diterima (ACC) oleh tim PR dan masuk antrean produksi.";

  MailApp.sendEmail({
    to: payload.recipientEmail,
    subject: subject,
    body: fullBody,
  });

  const mailId = generateNextMailLogId_(logSheet, payload.sentAt);
  logSheet.appendRow([
    mailId,
    payload.ticketId,
    payload.recipientName,
    payload.recipientEmail,
    payload.division,
    payload.title,
    payload.triggerStatus,
    subject,
    bodyPreview,
    payload.sentAt,
    "SMTP_READY",
  ]);
  const appendedRow = logSheet.getLastRow();
  logSheet.getRange(appendedRow, 10).setNumberFormat("yyyy-mm-dd hh:mm:ss");

  Logger.log("[Email F9] Terkirim & tercatat: " + mailId + " -> " + payload.recipientEmail);
}

function hasEmailAlreadyLogged_(logSheet, ticketId, triggerStatus) {
  const lastRow = logSheet.getLastRow();
  if (lastRow < 2) {
    return false;
  }
  const rows = logSheet.getRange(2, 2, lastRow - 1, 6).getValues(); // Col B (ticketId) .. Col G (triggerStatus)
  for (let i = 0; i < rows.length; i++) {
    if (String(rows[i][0]).trim() === ticketId && String(rows[i][5]).trim() === triggerStatus) {
      return true;
    }
  }
  return false;
}

function generateNextMailLogId_(logSheet, sentAt) {
  const yyyymm = Utilities.formatDate(sentAt, CONFIG.TIMEZONE, "yyyyMM");
  const prefix = "MAIL-" + yyyymm + "-";
  const lastRow = logSheet.getLastRow();
  let maxSeq = 0;

  if (lastRow >= 2) {
    const ids = logSheet.getRange(2, 1, lastRow - 1, 1).getValues();
    for (let i = 0; i < ids.length; i++) {
      const val = String(ids[i][0] || "").trim();
      if (val.indexOf(prefix) === 0) {
        const seq = parseInt(val.substring(prefix.length), 10);
        if (!isNaN(seq) && seq > maxSeq) {
          maxSeq = seq;
        }
      }
    }
  }

  return prefix + String(maxSeq + 1).padStart(3, "0");
}

function getOrCreateDriveFolder_(folderName) {
  const iter = DriveApp.getFoldersByName(folderName);
  return iter.hasNext() ? iter.next() : DriveApp.createFolder(folderName);
}

function getOrCreateSubfolder_(parentFolder, subName) {
  const iter = parentFolder.getFoldersByName(subName);
  return iter.hasNext() ? iter.next() : parentFolder.createFolder(subName);
}

function cleanupDefaultSheet_(ss, keepSheetIds) {
  const sheets = ss.getSheets();
  if (sheets.length <= keepSheetIds.length) {
    return;
  }
  sheets.forEach(function (sh) {
    if (keepSheetIds.indexOf(sh.getSheetId()) === -1 && sh.getLastRow() === 0) {
      ss.deleteSheet(sh);
    }
  });
}

function safeAlert_(message) {
  try {
    SpreadsheetApp.getUi().alert("Validasi ReqPR - WEB", message, SpreadsheetApp.getUi().ButtonSet.OK);
  } catch (err) {
    Logger.log("[Alert Fallback] " + message);
  }
}

function safeToast_(ss, message, title) {
  try {
    ss.toast(message, title, 8);
  } catch (err) {
    Logger.log("[Toast Fallback] " + title + ": " + message);
  }
}
