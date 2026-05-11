import { NextResponse } from "next/server";
import {
  AUTH_COOKIE_NAME,
  sessionCookieOptions,
} from "@/server/auth/sessionCookie";

export async function POST() {
  const res = NextResponse.json({ message: "Logged out." });
  res.cookies.set(AUTH_COOKIE_NAME, "", {
    ...sessionCookieOptions(0),
    maxAge: 0,
  });
  return res;
}
