import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { verifyAccessToken } from "@/lib/auth/jwt";
import { toPublicUser } from "@/server/auth/publicUser";
import { AUTH_COOKIE_NAME } from "@/server/auth/sessionCookie";
import { findUserById } from "@/server/auth/usersRepository";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;

  if (!token) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const payload = await verifyAccessToken(token);
    const user = await findUserById(payload.sub);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }
    return NextResponse.json({ user: toPublicUser(user) });
  } catch {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
}
