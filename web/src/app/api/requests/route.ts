import { NextRequest, NextResponse } from "next/server";
import { getPrSessionFromCookies } from "@/lib/auth";
import { createRequestWithEmail, listRequests } from "@/lib/store";
import { sanitizePublicRequest, validateCreateRequest } from "@/lib/validation";
import type { DesignRequest } from "@/types/reqpr";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isAllValue(value: string | null): boolean {
  if (!value) return true;
  const normalized = value.trim().toLowerCase();
  return normalized === "" || normalized === "all" || normalized === "semua";
}

function getDiffDaysFromToday(deadlineAt: string, now: Date): number | null {
  if (!deadlineAt) return null;
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = new Date(`${deadlineAt}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  return Math.round(
    (target.getTime() - todayStart.getTime()) / (1000 * 60 * 60 * 24)
  );
}

function matchesSearchQuery(
  item: DesignRequest,
  query: string,
  includePrivateFields: boolean
): boolean {
  const haystack: string[] = [
    item.ticketId,
    item.title,
    item.division,
    item.requesterName,
    item.mediaFormat,
    item.status,
    item.picDesigner,
  ];
  if (includePrivateFields) {
    haystack.push(item.requesterContact, item.requesterEmail, item.prNotes);
  }
  return haystack.some((field) => field.toLowerCase().includes(query));
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;

  const simulateError = searchParams.get("simulateError");
  if (simulateError === "1" || simulateError === "true") {
    return NextResponse.json(
      { error: "Simulasi gangguan sinkronisasi XLSX Master." },
      { status: 503 }
    );
  }

  const scopeParam = (searchParams.get("scope") || "public").trim().toLowerCase();
  const scope: "public" | "pr" = scopeParam === "pr" ? "pr" : "public";

  if (scope === "pr") {
    const session = await getPrSessionFromCookies();
    if (!session) {
      return NextResponse.json(
        { error: "Akses ditolak. Login Tim PR diperlukan untuk melihat data internal." },
        { status: 401 }
      );
    }
  }

  const refreshParam = searchParams.get("refresh");
  const forceRefresh = refreshParam === "1" || refreshParam === "true";

  const { requests, lastSyncedAt, cached, dataMode } = await listRequests({
    forceRefresh,
  });

  const q = (searchParams.get("q") || "").trim().toLowerCase();
  const division = searchParams.get("division");
  const status = searchParams.get("status");
  const pic = searchParams.get("pic");
  const deadline = (searchParams.get("deadline") || "").trim().toLowerCase();
  const now = new Date();

  const filtered = requests.filter((item) => {
    if (q && !matchesSearchQuery(item, q, scope === "pr")) {
      return false;
    }

    if (
      !isAllValue(division) &&
      item.division.trim().toLowerCase() !== division!.trim().toLowerCase()
    ) {
      return false;
    }

    if (
      !isAllValue(status) &&
      item.status.trim().toLowerCase() !== status!.trim().toLowerCase()
    ) {
      return false;
    }

    if (!isAllValue(pic)) {
      const picFilter = pic!.trim().toLowerCase();
      if (picFilter === "unassigned" || picFilter === "belum ditugaskan") {
        if (item.picDesigner.trim() !== "") {
          return false;
        }
      } else if (item.picDesigner.trim().toLowerCase() !== picFilter) {
        return false;
      }
    }

    if (deadline === "urgent" || deadline === "week") {
      if (item.status === "Selesai") {
        return false;
      }
      const diffDays = getDiffDaysFromToday(item.deadlineAt, now);
      if (diffDays === null) {
        return false;
      }
      const maxDays = deadline === "urgent" ? 3 : 7;
      if (diffDays > maxDays) {
        return false;
      }
    }

    return true;
  });

  const data =
    scope === "public" ? filtered.map(sanitizePublicRequest) : filtered;

  return NextResponse.json(
    {
      data,
      total: data.length,
      scope,
      lastSyncedAt,
      cached,
      dataMode,
      meta: {
        total: data.length,
        totalAll: requests.length,
        scope,
        lastSyncedAt,
        cached,
        dataMode,
      },
    },
    { status: 200 }
  );
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Body permintaan harus berupa JSON yang valid." },
      { status: 400 }
    );
  }

  const validation = validateCreateRequest(body);
  if (!validation.ok) {
    return NextResponse.json(
      {
        error: "Validasi formulir brief gagal. Periksa kolom yang ditandai.",
        errors: validation.errors,
      },
      { status: 400 }
    );
  }

  const { request: created, manageUrl, emailDeliveryMode } =
    await createRequestWithEmail(validation.data);

  return NextResponse.json(
    {
      data: sanitizePublicRequest(created),
      ticketId: created.ticketId,
      manageUrl,
      emailDeliveryMode,
    },
    { status: 201 }
  );
}
