import { jwtVerify } from "jose";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { JWT_AUDIENCE, JWT_ISSUER } from "@/lib/auth/jwt";
import { getJwtSecretBytes } from "@/lib/auth/secret";
import { AUTH_COOKIE_NAME } from "@/server/auth/sessionCookie";

const protectedPrefixes = ["/merchant", "/courier"];

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isProtected = protectedPrefixes.some((prefix) =>
    pathname.startsWith(prefix),
  );

  if (!isProtected) {
    return NextResponse.next();
  }

  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  try {
    await jwtVerify(token, getJwtSecretBytes(), {
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    });
    return NextResponse.next();
  } catch {
    const redirect = NextResponse.redirect(new URL("/login", request.url));
    redirect.cookies.set(AUTH_COOKIE_NAME, "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
    return redirect;
  }
}

export const config = {
  matcher: ["/merchant/:path*", "/courier/:path*"],
};
