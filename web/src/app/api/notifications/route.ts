import { NextResponse } from "next/server";
import { getPrSessionFromCookies } from "@/lib/auth";
import { listNotifications } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getPrSessionFromCookies();
  if (!session) {
    return NextResponse.json(
      { error: "Akses ditolak. Login Tim PR diperlukan untuk melihat log notifikasi." },
      { status: 401 }
    );
  }

  const notifications = await listNotifications();
  return NextResponse.json(
    {
      data: notifications,
      total: notifications.length,
    },
    { status: 200 }
  );
}
