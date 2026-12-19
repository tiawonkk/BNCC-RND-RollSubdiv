import { NextRequest, NextResponse } from "next/server";
import { getPrSessionFromCookies } from "@/lib/auth";
import { getRequestById, updateRequest } from "@/lib/store";
import { validateUpdateRequest } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const session = await getPrSessionFromCookies();
  if (!session) {
    return NextResponse.json(
      { error: "Akses ditolak. Login Tim PR diperlukan." },
      { status: 401 }
    );
  }

  const { id } = await context.params;
  const item = await getRequestById(id);

  if (!item) {
    return NextResponse.json(
      { error: `Tiket '${id}' tidak ditemukan.` },
      { status: 404 }
    );
  }

  return NextResponse.json({ data: item }, { status: 200 });
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const session = await getPrSessionFromCookies();
  if (!session) {
    return NextResponse.json(
      { error: "Akses ditolak. Login Tim PR diperlukan." },
      { status: 401 }
    );
  }

  const { id } = await context.params;
  const existing = await getRequestById(id);

  if (!existing) {
    return NextResponse.json(
      { error: `Tiket '${id}' tidak ditemukan.` },
      { status: 404 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Body permintaan harus berupa JSON yang valid." },
      { status: 400 }
    );
  }

  const validation = validateUpdateRequest(body, existing);
  if (!validation.ok) {
    return NextResponse.json(
      {
        error: "Validasi pembaruan tiket gagal. Periksa aturan transisi status.",
        errors: validation.errors,
      },
      { status: 400 }
    );
  }

  const updated = await updateRequest(existing.ticketId, validation.data);
  if (!updated) {
    return NextResponse.json(
      { error: `Tiket '${id}' tidak ditemukan.` },
      { status: 404 }
    );
  }

  return NextResponse.json(
    {
      data: updated.request,
      notificationTriggered: updated.notification,
    },
    { status: 200 }
  );
}
