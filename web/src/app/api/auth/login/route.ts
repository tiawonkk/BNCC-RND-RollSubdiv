import { NextRequest, NextResponse } from "next/server";
import {
  createSessionToken,
  PR_SESSION_COOKIE_NAME,
  PR_SESSION_MAX_AGE_SECONDS,
  verifyPrCredentials,
} from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isHttpsRequest(request: NextRequest): boolean {
  return (
    request.nextUrl.protocol === "https:" ||
    request.headers.get("x-forwarded-proto") === "https"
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

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return NextResponse.json(
      { error: "Payload login tidak valid." },
      { status: 400 }
    );
  }

  const payload = body as {
    accessCode?: string;
    email?: string;
    password?: string;
  };

  const user = verifyPrCredentials({
    accessCode: payload.accessCode,
    email: payload.email,
    password: payload.password,
  });

  if (!user) {
    return NextResponse.json(
      { error: "Kode akses atau kredensial email/kata sandi Tim PR tidak valid." },
      { status: 401 }
    );
  }

  const token = createSessionToken(user);
  const response = NextResponse.json({ user }, { status: 200 });

  response.cookies.set(PR_SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttpsRequest(request),
    path: "/",
    maxAge: PR_SESSION_MAX_AGE_SECONDS,
  });

  return response;
}
