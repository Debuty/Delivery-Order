import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { signAccessToken, getSessionMaxAgeSec } from "@/lib/auth/jwt";
import { verifyPassword } from "@/lib/auth/password";
import { toPublicUser } from "@/server/auth/publicUser";
import { loginSchema } from "@/server/auth/schemas";
import {
  AUTH_COOKIE_NAME,
  sessionCookieOptions,
} from "@/server/auth/sessionCookie";
import {
  findUserByEmail,
  findUserByPhone,
} from "@/server/auth/usersRepository";
import { validationErrorResponse } from "@/server/http/validationError";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  try {
    const parsed = loginSchema.parse(body);
    const user = parsed.phoneNumber
      ? await findUserByPhone(parsed.phoneNumber)
      : parsed.email
        ? await findUserByEmail(parsed.email)
        : undefined;

    if (
      !user ||
      !(await verifyPassword(parsed.password, user.passwordHash))
    ) {
      return NextResponse.json(
        { error: "Invalid phone/email or password." },
        { status: 401 },
      );
    }

    const token = await signAccessToken({
      sub: user.id,
      phoneNumber: user.phoneNumber,
      email: user.email,
      userType: user.userType,
    });

    const maxAge = getSessionMaxAgeSec();
    const res = NextResponse.json({
      message: "Login successful.",
      user: toPublicUser(user),
    });
    res.cookies.set(
      AUTH_COOKIE_NAME,
      token,
      sessionCookieOptions(maxAge),
    );
    return res;
  } catch (e) {
    if (e instanceof ZodError) {
      return validationErrorResponse(e);
    }
    throw {
      message: "Invalid phone/email or password.",
      status: 401,
    };
  }
}
