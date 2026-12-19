import { NextRequest, NextResponse } from "next/server";
import {
  deleteRequestByRequester,
  getRequestForOwner,
  updateRequestByRequester,
} from "@/lib/store";
import { validateRequesterUpdate } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const token = request.nextUrl.searchParams.get("token") ?? "";

  const result = await getRequestForOwner(id, token);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.code });
  }

  return NextResponse.json({ data: result.request }, { status: 200 });
}

export async function PATCH(request: NextRequest, context: RouteContext) {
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

  const token =
    typeof record?.token === "string"
      ? record.token
      : (request.nextUrl.searchParams.get("token") ?? "");

  const validation = validateRequesterUpdate(body);
  if (!validation.ok) {
    return NextResponse.json(
      {
        error: "Validasi pembaruan brief gagal. Periksa kolom yang ditandai.",
        errors: validation.errors,
      },
      { status: 400 }
    );
  }

  const result = await updateRequestByRequester(id, token, validation.data);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.code });
  }

  return NextResponse.json(
    {
      data: result.request,
      resubmittedFromRevision: result.resubmittedFromRevision,
    },
    { status: 200 }
  );
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const token = request.nextUrl.searchParams.get("token") ?? "";

  const result = await deleteRequestByRequester(id, token);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.code });
  }

  return NextResponse.json(
    { ok: true, ticketId: result.ticketId },
    { status: 200 }
  );
}
