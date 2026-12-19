import crypto from "crypto";
import { DUMMY_PR_CREDENTIALS } from "@/lib/constants";
import type { PRSessionUser } from "@/types/reqpr";

export const PR_SESSION_COOKIE_NAME = "reqpr_pr_session";
export const PR_SESSION_MAX_AGE_SECONDS = 60 * 60 * 24; // 24 jam

const DEFAULT_SESSION_SECRET = "reqpr-dev-secret-change-in-production-cluster1";

interface SessionTokenPayload {
  name: string;
  email: string;
  role: "Tim PR";
  iat: number;
  exp: number;
}

function getSessionSecret(): string {
  return process.env.REQPR_SESSION_SECRET || DEFAULT_SESSION_SECRET;
}

function safeEqualStrings(a: string, b: string): boolean {
  const hashA = crypto.createHash("sha256").update(a, "utf8").digest();
  const hashB = crypto.createHash("sha256").update(b, "utf8").digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

/**
 * Memverifikasi kredensial internal Tim PR menggunakan kode akses cepat
 * ATAU pasangan email + kata sandi.
 */
export function verifyPrCredentials(input: {
  accessCode?: string;
  email?: string;
  password?: string;
}): PRSessionUser | null {
  if (!input || typeof input !== "object") {
    return null;
  }

  const expectedAccessCode = (
    process.env.REQPR_PR_ACCESS_CODE || DUMMY_PR_CREDENTIALS.accessCode
  ).trim();
  const expectedEmail = (
    process.env.REQPR_PR_EMAIL || DUMMY_PR_CREDENTIALS.email
  )
    .trim()
    .toLowerCase();
  const expectedPassword =
    process.env.REQPR_PR_PASSWORD || DUMMY_PR_CREDENTIALS.password;

  const accessCodeMatched =
    typeof input.accessCode === "string" &&
    input.accessCode.trim().length > 0 &&
    safeEqualStrings(input.accessCode.trim(), expectedAccessCode);

  const emailPasswordMatched =
    typeof input.email === "string" &&
    typeof input.password === "string" &&
    input.email.trim().length > 0 &&
    input.password.length > 0 &&
    safeEqualStrings(input.email.trim().toLowerCase(), expectedEmail) &&
    safeEqualStrings(input.password, expectedPassword);

  if (!accessCodeMatched && !emailPasswordMatched) {
    return null;
  }

  return {
    authenticated: true,
    name: process.env.REQPR_PR_DISPLAY_NAME || "Koordinator Tim PR",
    email: expectedEmail,
    role: "Tim PR",
  };
}

/**
 * Membuat token sesi bertanda tangan HMAC-SHA256 dengan payload base64url dan masa berlaku 24 jam.
 */
export function createSessionToken(user: PRSessionUser): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const payload: SessionTokenPayload = {
    name: user.name,
    email: user.email,
    role: user.role,
    iat: nowSec,
    exp: nowSec + PR_SESSION_MAX_AGE_SECONDS,
  };

  const encodedPayload = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const signature = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encodedPayload)
    .digest("base64url");

  return `${encodedPayload}.${signature}`;
}

/**
 * Memverifikasi integritas HMAC-SHA256 (constant-time) dan masa berlaku token sesi Tim PR.
 */
export function verifySessionToken(
  token: string | undefined
): PRSessionUser | null {
  if (!token || typeof token !== "string") {
    return null;
  }

  const parts = token.split(".");
  if (parts.length !== 2) {
    return null;
  }

  const [encodedPayload, providedSignature] = parts;
  if (!encodedPayload || !providedSignature) {
    return null;
  }

  const expectedDigest = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encodedPayload)
    .digest();

  let providedDigest: Buffer;
  try {
    providedDigest = Buffer.from(providedSignature, "base64url");
  } catch {
    return null;
  }

  if (
    expectedDigest.length !== providedDigest.length ||
    !crypto.timingSafeEqual(expectedDigest, providedDigest) ||
    providedDigest.toString("base64url") !== providedSignature
  ) {
    return null;
  }

  try {
    const decodedJson = Buffer.from(encodedPayload, "base64url").toString(
      "utf8"
    );
    const payload = JSON.parse(decodedJson) as Partial<SessionTokenPayload>;

    if (
      typeof payload.name !== "string" ||
      typeof payload.email !== "string" ||
      payload.role !== "Tim PR" ||
      typeof payload.exp !== "number" ||
      !Number.isFinite(payload.exp)
    ) {
      return null;
    }

    const nowSec = Math.floor(Date.now() / 1000);
    if (payload.exp <= nowSec) {
      return null;
    }

    return {
      authenticated: true,
      name: payload.name,
      email: payload.email,
      role: "Tim PR",
    };
  } catch {
    return null;
  }
}

/**
 * Membaca dan memverifikasi cookie sesi Tim PR pada konteks Server Component / Route Handler Next.js 15.
 */
export async function getPrSessionFromCookies(): Promise<PRSessionUser | null> {
  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  const token = cookieStore.get(PR_SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}
