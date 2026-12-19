export function formatDateId(isoDate: string | null | undefined): string {
  if (!isoDate) return "-";
  const date = new Date(isoDate.length === 10 ? `${isoDate}T00:00:00` : isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatDateTimeId(isoDateTime: string | null | undefined): string {
  if (!isoDateTime) return "-";
  const date = new Date(isoDateTime);
  if (Number.isNaN(date.getTime())) return isoDateTime;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

export function getDeadlineBadge(
  deadlineAt: string,
  status: string,
  referenceDate: Date = new Date()
): { label: string; tone: "neutral" | "warn" | "danger" | "done" } {
  if (status === "Selesai") {
    return { label: "Terselesaikan", tone: "done" };
  }
  const todayStart = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
  const target = new Date(`${deadlineAt}T00:00:00`);
  if (Number.isNaN(target.getTime())) {
    return { label: deadlineAt, tone: "neutral" };
  }
  const diffDays = Math.round(
    (target.getTime() - todayStart.getTime()) / (1000 * 60 * 60 * 24)
  );
  if (diffDays < 0) {
    return { label: `Lewat ${Math.abs(diffDays)} hari`, tone: "danger" };
  }
  if (diffDays === 0) {
    return { label: "Deadline Hari Ini", tone: "danger" };
  }
  if (diffDays <= 2) {
    return { label: `Mendesak (H-${diffDays})`, tone: "danger" };
  }
  if (diffDays <= 5) {
    return { label: `H-${diffDays}`, tone: "warn" };
  }
  return { label: `H-${diffDays}`, tone: "neutral" };
}

/**
 * Mengubah URL Magic Link absolut (mis. http://localhost:3000/request/kelola?...)
 * menjadi path relatif agar navigasi in-app selalu memakai origin/port aktif.
 */
export function toRelativeManageHref(url: string): string {
  if (!url) return "/request/kelola";
  if (url.startsWith("/")) return url;
  try {
    const parsed = new URL(url);
    return `${parsed.pathname}${parsed.search}`;
  } catch {
    return url;
  }
}
