import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { verifyAccessToken } from "@/lib/auth/jwt";
import { getPostAuthRoute } from "@/features/auth/utils/getPostAuthRoute";
import { AUTH_COOKIE_NAME } from "@/server/auth/sessionCookie";
import { ROUTES } from "@/shared/constants/routes";

const protectedPrefixes = [ROUTES.merchant, ROUTES.courier];

function clearSessionAndRedirectToLogin(request: NextRequest) {
  const redirect = NextResponse.redirect(new URL(ROUTES.login, request.url));
  redirect.cookies.set(AUTH_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return redirect;
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isProtected = protectedPrefixes.some((prefix) =>
    pathname.startsWith(prefix),
  );

  if (!isProtected) {
    return NextResponse.next();
  }

  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) {
    return NextResponse.redirect(new URL(ROUTES.login, request.url));
  }

  try {
    const session = await verifyAccessToken(token);
    const allowedRoute = getPostAuthRoute(session.userType);
    const isAllowed = pathname.startsWith(allowedRoute);

    if (!isAllowed) {
      return NextResponse.redirect(new URL(allowedRoute, request.url));
    }

    return NextResponse.next();
  } catch {
    return clearSessionAndRedirectToLogin(request);
  }
}

export const config = {
  matcher: ["/merchant/:path*", "/courier/:path*"],
};
