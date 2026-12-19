import { NextResponse } from "next/server";
import { getPrSessionFromCookies } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getPrSessionFromCookies();
  return NextResponse.json(
    {
      authenticated: Boolean(user),
      user,
    },
    { status: 200 }
  );
}
