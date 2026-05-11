import { SignJWT, jwtVerify } from "jose";
import { getJwtSecretBytes } from "@/lib/auth/secret";
import type { AccessTokenPayload } from "@/server/auth/types";

export const JWT_ISSUER = "delivery-order";
export const JWT_AUDIENCE = "delivery-order-web";

function expirySeconds(): number {
  const raw = process.env.JWT_EXPIRES_IN_SEC;
  const n = raw ? Number(raw) : 60 * 60 * 24 * 7;
  return Number.isFinite(n) && n > 0 ? n : 60 * 60 * 24 * 7;
}

export function getSessionMaxAgeSec(): number {
  return expirySeconds();
}

export async function signAccessToken(
  claims: AccessTokenPayload,
): Promise<string> {
  const secret = getJwtSecretBytes(); 
  return new SignJWT({
    phoneNumber: claims.phoneNumber,
    email: claims.email,
    userType: claims.userType,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(claims.sub)
    .setIssuedAt()
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setExpirationTime(`${expirySeconds()}s`)
    .sign(secret);
}

export async function verifyAccessToken(
  token: string,
): Promise<AccessTokenPayload> {
  const secret = getJwtSecretBytes();
  const { payload } = await jwtVerify(token, secret, {
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE,
  });

  const userType = payload.userType;
  if (
    userType !== "merchant" &&
    userType !== "driver" &&
    userType !== "both"
  ) {
    throw new Error("Invalid token payload");
  }

  return {
    sub: String(payload.sub),
    phoneNumber: String(payload.phoneNumber),
    email:
      payload.email === undefined || payload.email === null
        ? null
        : String(payload.email),
    userType,
  };
}
