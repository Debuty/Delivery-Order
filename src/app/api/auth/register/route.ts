import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { signAccessToken, getSessionMaxAgeSec } from "@/lib/auth/jwt";
import { hashPassword } from "@/lib/auth/password";
import { toPublicUser } from "@/server/auth/publicUser";
import { registerSchema } from "@/server/auth/schemas";
import {
  AUTH_COOKIE_NAME,
  sessionCookieOptions,
} from "@/server/auth/sessionCookie";
import type { StoredUser } from "@/server/auth/types";
import {
  findUserByEmail,
  findUserByPhone,
  insertUser,
  normalizeRegisteredPhone,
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
    const parsed = registerSchema.parse(body);
    const phone = normalizeRegisteredPhone(parsed.phoneNumber);

    if (await findUserByPhone(phone)) {
      return NextResponse.json(
        { error: "An account with this phone number already exists." },
        { status: 409 },
      );
    }

    if (parsed.email && (await findUserByEmail(parsed.email))) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 },
      );
    }

    const passwordHash = await hashPassword(parsed.password);
    const row: StoredUser = {
      id: "",
      fullName: parsed.fullName,
      phoneNumber: phone,
      email: parsed.email,
      passwordHash,
      userType: parsed.userType,
      createdAt: new Date().toISOString(),
    };

    const createdUser = await insertUser(row);

    const token = await signAccessToken({
      sub: createdUser.id,
      phoneNumber: createdUser.phoneNumber,
      email: createdUser.email,
      userType: createdUser.userType,
    });

    const maxAge = getSessionMaxAgeSec();
    const res = NextResponse.json(
      {
        message: "Registration successful.",
        user: toPublicUser(createdUser),
      },
      { status: 201 },
    );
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
    throw e;
  }
}
