import type { DesignRequest, RequestStatus } from "@/types/reqpr";

export type DeadlineFilterValue = "all" | "urgent_3d" | "next_7d";

export const UNASSIGNED_PIC_VALUE = "__UNASSIGNED__";

export const DEADLINE_FILTER_OPTIONS: ReadonlyArray<{
  value: DeadlineFilterValue;
  label: string;
}> = [
  { value: "all", label: "Semua Tenggat" },
  { value: "urgent_3d", label: "Mendesak <= 3 Hari" },
  { value: "next_7d", label: "7 Hari Ke Depan" },
] as const;

/**
 * Validasi URL Google Drive untuk hasil desain final (F6).
 * Menerima URL HTTPS dari domain drive.google.com atau docs.google.com
 * dengan path spesifik (bukan hanya root domain).
 */
export function isValidGoogleDriveUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    const isGoogleDriveHost =
      host === "drive.google.com" || host === "docs.google.com";
    if (!isGoogleDriveHost) return false;
    const pathClean = parsed.pathname.replace(/\/+$/, "");
    return pathClean.length > 1;
  } catch {
    return false;
  }
}

/**
 * Membuat contoh URL Google Drive valid untuk percepatan uji demo (F6).
 */
export function buildDemoGdriveUrl(ticketId: string, title: string): string {
  const safeTicket = ticketId.replace(/[^A-Za-z0-9]/g, "");
  const slug = title
    .replace(/[^A-Za-z0-9\s]/g, "")
    .trim()
    .split(/\s+/)
    .slice(0, 3)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join("");
  const suffix = slug ? `_${slug}` : "_FinalDesign";
  return `https://drive.google.com/drive/folders/1Final_${safeTicket}${suffix}`;
}

/**
 * Kelas warna badge urgensi deadline sesuai WCAG 2.2 AA (>= 4.5:1).
 */
export function getDeadlineToneClasses(
  tone: "neutral" | "warn" | "danger" | "done"
): string {
  switch (tone) {
    case "danger":
      return "bg-[#FEE2E2] text-[#991B1B] border-[#EF4444]/40";
    case "warn":
      return "bg-[#FEF3C7] text-[#92400E] border-[#F59E0B]/40";
    case "done":
      return "bg-[#DCFCE7] text-[#166534] border-[#22C55E]/40";
    case "neutral":
    default:
      return "bg-surface-2 text-ink-secondary border-line-subtle";
  }
}

/**
 * Kelas teks urgensi deadline tanpa kotak pada latar putih (#FFFFFF).
 * Seluruh kombinasi memenuhi kontras WCAG 2.2 AAA (>= 7:1).
 */
export function getDeadlineTextToneClasses(
  tone: "neutral" | "warn" | "danger" | "done"
): string {
  switch (tone) {
    case "danger":
      return "font-medium text-[#991B1B]";
    case "warn":
      return "font-medium text-[#92400E]";
    case "done":
      return "text-[#166534]";
    case "neutral":
    default:
      return "text-ink-muted";
  }
}

/**
 * Menghitung selisih hari antara deadlineAt (YYYY-MM-DD) dengan hari ini.
 */
export function getDaysUntilDeadline(
  deadlineAt: string,
  referenceDate: Date = new Date()
): number | null {
  const todayStart = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
  const target = new Date(`${deadlineAt}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  return Math.round(
    (target.getTime() - todayStart.getTime()) / (1000 * 60 * 60 * 24)
  );
}

/**
 * Mengurutkan antrean operasional PR:
 * - Tiket aktif (belum Selesai) diprioritaskan di atas, diurutkan dari deadline terdekat (ascending).
 * - Tiket Selesai diletakkan di bawah, diurutkan dari deadline terbaru (descending).
 */
export function sortPrQueue(items: DesignRequest[]): DesignRequest[] {
  return [...items].sort((a, b) => {
    const aDone = a.status === "Selesai";
    const bDone = b.status === "Selesai";
    if (aDone !== bDone) {
      return aDone ? 1 : -1;
    }
    const timeA = new Date(`${a.deadlineAt}T00:00:00`).getTime();
    const timeB = new Date(`${b.deadlineAt}T00:00:00`).getTime();
    const safeA = Number.isNaN(timeA) ? Number.MAX_SAFE_INTEGER : timeA;
    const safeB = Number.isNaN(timeB) ? Number.MAX_SAFE_INTEGER : timeB;

    if (!aDone) {
      if (safeA !== safeB) return safeA - safeB;
      return a.submittedAt.localeCompare(b.submittedAt);
    }

    if (safeA !== safeB) return safeB - safeA;
    return b.updatedAt.localeCompare(a.updatedAt);
  });
}

/**
 * Menghitung jumlah tiket per status baku (5 status).
 */
export function countByStatus(
  items: DesignRequest[]
): Record<RequestStatus, number> {
  const counts: Record<RequestStatus, number> = {
    "Menunggu ACC": 0,
    "Perlu Revisi Brief": 0,
    "Diterima (ACC)": 0,
    Diproses: 0,
    Selesai: 0,
  };
  for (const item of items) {
    if (item.status in counts) {
      counts[item.status] += 1;
    }
  }
  return counts;
}

/**
 * Mengonversi nomor HP Indonesia (mis. 0812-8841-2201) menjadi tautan wa.me yang aman.
 */
export function buildWhatsAppHref(contact: string): string | null {
  const digits = contact.replace(/\D/g, "");
  if (digits.length < 9) return null;
  if (digits.startsWith("0")) {
    return `https://wa.me/62${digits.slice(1)}`;
  }
  if (digits.startsWith("62")) {
    return `https://wa.me/${digits}`;
  }
  return `https://wa.me/${digits}`;
}

export function formatDataModeLabel(dataMode: string | undefined): {
  label: string;
  isDummy: boolean;
} {
  if (dataMode === "google_sheets") {
    return { label: "Sheets Live", isDummy: false };
  }
  return { label: "Mode Dummy", isDummy: true };
}
