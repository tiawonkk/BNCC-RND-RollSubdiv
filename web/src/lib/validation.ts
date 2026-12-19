import { MEDIA_FORMATS, REQUEST_STATUSES } from "@/lib/constants";
import type {
  CreateRequestInput,
  DesignRequest,
  MediaFormat,
  PublicDesignRequest,
  RequesterUpdateInput,
  RequestStatus,
  UpdateRequestInput,
} from "@/types/reqpr";

const ALLOWED_GDRIVE_HOSTS = new Set(["drive.google.com", "docs.google.com"]);
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isMediaFormat(value: string): value is MediaFormat {
  return (MEDIA_FORMATS as readonly string[]).includes(value);
}

function isRequestStatus(value: string): value is RequestStatus {
  return (REQUEST_STATUSES as readonly string[]).includes(value);
}

function isValidIsoDate(value: string): boolean {
  if (!ISO_DATE_REGEX.test(value)) {
    return false;
  }
  const [yearStr, monthStr, dayStr] = value.split("-");
  const year = Number.parseInt(yearStr, 10);
  const month = Number.parseInt(monthStr, 10);
  const day = Number.parseInt(dayStr, 10);
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() + 1 === month &&
    parsed.getUTCDate() === day
  );
}

export function isValidHttpsUrl(url: string): boolean {
  if (typeof url !== "string") {
    return false;
  }
  const trimmed = url.trim();
  if (!trimmed || /\s/.test(trimmed)) {
    return false;
  }
  try {
    const parsed = new URL(trimmed);
    return (
      parsed.protocol === "https:" &&
      parsed.hostname.length > 0 &&
      !parsed.username &&
      !parsed.password
    );
  } catch {
    return false;
  }
}

/**
 * Validasi tautan Google Drive / Google Docs resmi untuk serah-terima aset final PR.
 * Hanya menerima URL https:// dengan hostname tepat drive.google.com atau docs.google.com.
 */
export function isValidGoogleDriveUrl(url: string): boolean {
  if (!isValidHttpsUrl(url)) {
    return false;
  }
  try {
    const parsed = new URL(url.trim());
    return ALLOWED_GDRIVE_HOSTS.has(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}

/**
 * Menghapus properti kontak pribadi pemohon (requesterContact & requesterEmail)
 * serta token rahasia (editToken) sepenuhnya dari objek publik untuk mematuhi privasi F7.
 */
export function sanitizePublicRequest(req: DesignRequest): PublicDesignRequest {
  const {
    requesterContact: _requesterContact,
    requesterEmail: _requesterEmail,
    editToken: _editToken,
    ...publicRequest
  } = req;
  return publicRequest;
}

export function validateCreateRequest(
  input: unknown
): { ok: true; data: CreateRequestInput } | { ok: false; errors: Record<string, string> } {
  if (!isPlainRecord(input)) {
    return {
      ok: false,
      errors: { _form: "Payload formulir brief harus berupa objek JSON yang valid." },
    };
  }

  const errors: Record<string, string> = {};

  const division = typeof input.division === "string" ? input.division.trim() : "";
  if (!division) {
    errors.division = "Divisi pengaju wajib diisi.";
  }

  const requesterName =
    typeof input.requesterName === "string" ? input.requesterName.trim() : "";
  if (!requesterName) {
    errors.requesterName = "Nama pemohon wajib diisi.";
  }

  const requesterContact =
    typeof input.requesterContact === "string" ? input.requesterContact.trim() : "";
  if (!requesterContact) {
    errors.requesterContact = "Nomor WhatsApp / kontak aktif wajib diisi.";
  }

  const requesterEmail =
    typeof input.requesterEmail === "string" ? input.requesterEmail.trim() : "";
  if (!requesterEmail) {
    errors.requesterEmail = "Alamat email pemohon wajib diisi.";
  } else if (!EMAIL_REGEX.test(requesterEmail)) {
    errors.requesterEmail = "Format alamat email pemohon tidak valid.";
  }

  const title = typeof input.title === "string" ? input.title.trim() : "";
  if (title.length < 5) {
    errors.title = "Judul permintaan desain minimal 5 karakter.";
  }

  const mediaFormatRaw =
    typeof input.mediaFormat === "string" ? input.mediaFormat.trim() : "";
  if (!mediaFormatRaw || !isMediaFormat(mediaFormatRaw)) {
    errors.mediaFormat = "Format media harus dipilih dari daftar format baku.";
  }

  const dimensionsNote =
    typeof input.dimensionsNote === "string" ? input.dimensionsNote.trim() : "";
  if (!dimensionsNote) {
    errors.dimensionsNote = "Spesifikasi ukuran atau rasio desain wajib diisi.";
  }

  const copywriting =
    typeof input.copywriting === "string" ? input.copywriting.trim() : "";
  if (copywriting.length < 15) {
    errors.copywriting = "Teks copywriting wajib diisi minimal 15 karakter.";
  }

  const deadlineAt =
    typeof input.deadlineAt === "string" ? input.deadlineAt.trim() : "";
  if (!deadlineAt) {
    errors.deadlineAt = "Tanggal deadline wajib diisi (format YYYY-MM-DD).";
  } else if (!isValidIsoDate(deadlineAt)) {
    errors.deadlineAt = "Tanggal deadline tidak valid; gunakan format YYYY-MM-DD.";
  }

  let assetDriveUrl = "";
  if (input.assetDriveUrl !== undefined && input.assetDriveUrl !== null) {
    if (typeof input.assetDriveUrl !== "string") {
      errors.assetDriveUrl = "Tautan aset referensi harus berupa teks URL.";
    } else {
      assetDriveUrl = input.assetDriveUrl.trim();
      if (assetDriveUrl.length > 0 && !isValidHttpsUrl(assetDriveUrl)) {
        errors.assetDriveUrl =
          "Tautan aset referensi harus berupa URL https:// yang valid.";
      }
    }
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    data: {
      division,
      requesterName,
      requesterContact,
      requesterEmail,
      title,
      mediaFormat: mediaFormatRaw as MediaFormat,
      dimensionsNote,
      copywriting,
      assetDriveUrl,
      deadlineAt,
    },
  };
}

export function validateUpdateRequest(
  input: unknown,
  existing: DesignRequest
): { ok: true; data: UpdateRequestInput } | { ok: false; errors: Record<string, string> } {
  if (!isPlainRecord(input)) {
    return {
      ok: false,
      errors: { _form: "Payload pembaruan tiket harus berupa objek JSON yang valid." },
    };
  }

  const errors: Record<string, string> = {};
  const data: UpdateRequestInput = {};

  let targetStatus: RequestStatus = existing.status;
  if (input.status !== undefined) {
    if (typeof input.status !== "string" || !isRequestStatus(input.status.trim())) {
      errors.status = "Status permintaan tidak termasuk daftar 5 status baku.";
    } else {
      targetStatus = input.status.trim() as RequestStatus;
      data.status = targetStatus;
    }
  }

  let effectivePrNotes = existing.prNotes.trim();
  if (input.prNotes !== undefined) {
    if (typeof input.prNotes !== "string") {
      errors.prNotes = "Catatan PR harus berupa teks.";
    } else {
      effectivePrNotes = input.prNotes.trim();
      data.prNotes = effectivePrNotes;
    }
  }

  if (input.picDesigner !== undefined) {
    if (typeof input.picDesigner !== "string") {
      errors.picDesigner = "Nama PIC desainer harus berupa teks.";
    } else {
      data.picDesigner = input.picDesigner.trim();
    }
  }

  let effectiveGdriveResultUrl = existing.gdriveResultUrl.trim();
  if (input.gdriveResultUrl !== undefined) {
    if (typeof input.gdriveResultUrl !== "string") {
      errors.gdriveResultUrl = "Tautan Google Drive hasil harus berupa teks URL.";
    } else {
      effectiveGdriveResultUrl = input.gdriveResultUrl.trim();
      data.gdriveResultUrl = effectiveGdriveResultUrl;
    }
  }

  if (!errors.status) {
    if (targetStatus === "Perlu Revisi Brief" && effectivePrNotes.length < 10) {
      errors.prNotes =
        "Catatan PR wajib diisi minimal 10 karakter saat status 'Perlu Revisi Brief'.";
    }

    if (targetStatus === "Selesai") {
      if (!isValidGoogleDriveUrl(effectiveGdriveResultUrl)) {
        errors.gdriveResultUrl =
          "Tautan Google Drive hasil (https://drive.google.com atau https://docs.google.com) wajib valid sebelum status diubah ke 'Selesai'.";
      }
    } else if (
      !errors.gdriveResultUrl &&
      effectiveGdriveResultUrl.length > 0 &&
      !isValidGoogleDriveUrl(effectiveGdriveResultUrl)
    ) {
      errors.gdriveResultUrl =
        "Tautan Google Drive hasil harus berupa URL https://drive.google.com atau https://docs.google.com yang valid.";
    }
  } else if (
    !errors.gdriveResultUrl &&
    effectiveGdriveResultUrl.length > 0 &&
    !isValidGoogleDriveUrl(effectiveGdriveResultUrl)
  ) {
    errors.gdriveResultUrl =
      "Tautan Google Drive hasil harus berupa URL https://drive.google.com atau https://docs.google.com yang valid.";
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return { ok: true, data };
}

export function validateRequesterUpdate(
  input: unknown
): { ok: true; data: RequesterUpdateInput } | { ok: false; errors: Record<string, string> } {
  if (!isPlainRecord(input)) {
    return {
      ok: false,
      errors: { _form: "Payload pembaruan brief harus berupa objek JSON yang valid." },
    };
  }

  const errors: Record<string, string> = {};
  const data: RequesterUpdateInput = {};

  if (input.division !== undefined) {
    const division = typeof input.division === "string" ? input.division.trim() : "";
    if (!division) {
      errors.division = "Divisi pengaju wajib diisi.";
    } else {
      data.division = division;
    }
  }

  if (input.requesterName !== undefined) {
    const requesterName =
      typeof input.requesterName === "string" ? input.requesterName.trim() : "";
    if (!requesterName) {
      errors.requesterName = "Nama pemohon wajib diisi.";
    } else {
      data.requesterName = requesterName;
    }
  }

  if (input.requesterContact !== undefined) {
    const requesterContact =
      typeof input.requesterContact === "string" ? input.requesterContact.trim() : "";
    if (!requesterContact) {
      errors.requesterContact = "Nomor WhatsApp / kontak aktif wajib diisi.";
    } else {
      data.requesterContact = requesterContact;
    }
  }

  if (input.title !== undefined) {
    const title = typeof input.title === "string" ? input.title.trim() : "";
    if (title.length < 5) {
      errors.title = "Judul permintaan desain minimal 5 karakter.";
    } else {
      data.title = title;
    }
  }

  if (input.mediaFormat !== undefined) {
    const mediaFormatRaw =
      typeof input.mediaFormat === "string" ? input.mediaFormat.trim() : "";
    if (!mediaFormatRaw || !isMediaFormat(mediaFormatRaw)) {
      errors.mediaFormat = "Format media harus dipilih dari daftar format baku.";
    } else {
      data.mediaFormat = mediaFormatRaw as MediaFormat;
    }
  }

  if (input.dimensionsNote !== undefined) {
    const dimensionsNote =
      typeof input.dimensionsNote === "string" ? input.dimensionsNote.trim() : "";
    if (!dimensionsNote) {
      errors.dimensionsNote = "Spesifikasi ukuran atau rasio desain wajib diisi.";
    } else {
      data.dimensionsNote = dimensionsNote;
    }
  }

  if (input.copywriting !== undefined) {
    const copywriting =
      typeof input.copywriting === "string" ? input.copywriting.trim() : "";
    if (copywriting.length < 15) {
      errors.copywriting = "Teks copywriting wajib diisi minimal 15 karakter.";
    } else {
      data.copywriting = copywriting;
    }
  }

  if (input.deadlineAt !== undefined) {
    const deadlineAt =
      typeof input.deadlineAt === "string" ? input.deadlineAt.trim() : "";
    if (!deadlineAt) {
      errors.deadlineAt = "Tanggal deadline wajib diisi (format YYYY-MM-DD).";
    } else if (!isValidIsoDate(deadlineAt)) {
      errors.deadlineAt = "Tanggal deadline tidak valid; gunakan format YYYY-MM-DD.";
    } else {
      data.deadlineAt = deadlineAt;
    }
  }

  if (input.assetDriveUrl !== undefined) {
    if (input.assetDriveUrl === null) {
      data.assetDriveUrl = "";
    } else if (typeof input.assetDriveUrl !== "string") {
      errors.assetDriveUrl = "Tautan aset referensi harus berupa teks URL.";
    } else {
      const assetDriveUrl = input.assetDriveUrl.trim();
      if (assetDriveUrl.length > 0 && !isValidHttpsUrl(assetDriveUrl)) {
        errors.assetDriveUrl =
          "Tautan aset referensi harus berupa URL https:// yang valid.";
      } else {
        data.assetDriveUrl = assetDriveUrl;
      }
    }
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return { ok: true, data };
}
