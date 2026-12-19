import { NextRequest, NextResponse } from "next/server";
import { getPrSessionFromCookies } from "@/lib/auth";
import {
  computeMonthlyStats,
  listNotifications,
  listRequests,
} from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const session = await getPrSessionFromCookies();
  if (!session) {
    return NextResponse.json(
      { error: "Akses ditolak. Login Tim PR diperlukan untuk melihat statistik bulanan." },
      { status: 401 }
    );
  }

  const refreshParam = request.nextUrl.searchParams.get("refresh");
  const forceRefresh = refreshParam === "1" || refreshParam === "true";

  const [{ requests, dataMode }, notifications] = await Promise.all([
    listRequests({ forceRefresh }),
    listNotifications(),
  ]);

  const stats = computeMonthlyStats(requests, notifications.length, dataMode);
  return NextResponse.json(stats, { status: 200 });
}
