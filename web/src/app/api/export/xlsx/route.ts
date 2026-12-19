import { NextResponse } from "next/server";
import { getPrSessionFromCookies } from "@/lib/auth";
import {
  computeMonthlyStats,
  listNotifications,
  listRequests,
} from "@/lib/store";
import { buildMasterWorkbookBuffer } from "@/lib/xlsx-export";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getPrSessionFromCookies();
  if (!session) {
    return NextResponse.json(
      { error: "Akses ditolak. Login Tim PR diperlukan untuk mengunduh master XLSX." },
      { status: 401 }
    );
  }

  const [{ requests, dataMode }, notifications] = await Promise.all([
    listRequests({ forceRefresh: true }),
    listNotifications(),
  ]);

  const stats = computeMonthlyStats(requests, notifications.length, dataMode);
  const buffer = buildMasterWorkbookBuffer(requests, stats, notifications);
  const dateStamp = new Date().toISOString().slice(0, 10);
  const filename = `reqpr-master-${dateStamp}.xlsx`;

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
