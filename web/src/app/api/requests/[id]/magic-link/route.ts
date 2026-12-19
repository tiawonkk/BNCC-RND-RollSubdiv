import { NextRequest, NextResponse } from "next/server";
import { requestMagicLink } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Body permintaan harus berupa JSON yang valid." },
      { status: 400 }
    );
  }

  const record =
    typeof body === "object" && body !== null && !Array.isArray(body)
      ? (body as Record<string, unknown>)
      : null;

  const email = typeof record?.email === "string" ? record.email.trim() : "";
  if (!email) {
    return NextResponse.json(
      { error: "Alamat email pemohon wajib diisi." },
      { status: 400 }
    );
  }

  const result = await requestMagicLink(id, email);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.code });
  }

  const responsePayload: {
    ok: true;
    deliveryMode: "SMTP_SENT" | "DUMMY_LOG" | "SMTP_FAILED_FALLBACK";
    notificationId: string;
    message: string;
    previewManageUrl?: string;
  } = {
    ok: true,
    deliveryMode: result.deliveryMode,
    notificationId: result.notification.id,
    message:
      result.deliveryMode === "SMTP_SENT"
        ? "Tautan kelola mandiri telah dikirim ke alamat email pemohon."
        : "Mode simulasi (DUMMY_LOG): tautan kelola mandiri berhasil dicatat di Email Outbox.",
  };

  if (result.deliveryMode === "DUMMY_LOG") {
    responsePayload.previewManageUrl = result.manageUrl;
  }

  return NextResponse.json(responsePayload, { status: 200 });
}
