import "server-only";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { verifyAccessToken } from "@/lib/auth/jwt";
import { AUTH_COOKIE_NAME } from "@/server/auth/sessionCookie";
import type { AccessTokenPayload } from "@/server/auth/types";

export function unauthorizedResponse(message = "Unauthorized.") {
  return NextResponse.json({ error: message }, { status: 401 });
}

export function forbiddenResponse(message = "Forbidden.") {
  return NextResponse.json({ error: message }, { status: 403 });
}

export async function getSession(): Promise<AccessTokenPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    return await verifyAccessToken(token);
  } catch {
    return null;
  }
}

export async function requireSession(): Promise<
  AccessTokenPayload | NextResponse
> {
  const session = await getSession();
  if (!session) return unauthorizedResponse();
  return session;
}

export function parseUserId(session: AccessTokenPayload): number {
  return Number(session.sub);
}

export function isMerchant(session: AccessTokenPayload): boolean {
  return session.userType === "merchant" || session.userType === "both";
}

export function isDriver(session: AccessTokenPayload): boolean {
  return session.userType === "driver" || session.userType === "both";
}

export async function requireMerchant(): Promise<
  AccessTokenPayload | NextResponse
> {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;
  if (!isMerchant(session)) {
    return forbiddenResponse("Merchant access required.");
  }
  return session;
}

export async function requireDriver(): Promise<
  AccessTokenPayload | NextResponse
> {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;
  if (!isDriver(session)) {
    return forbiddenResponse("Driver access required.");
  }
  return session;
}
