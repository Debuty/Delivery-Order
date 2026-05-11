const DEV_FALLBACK =
  "dev-only-do-not-use-in-production-min-32-characters-long-secret-key";

export function getJwtSecretBytes(): Uint8Array {
  const secret = process.env.JWT_SECRET?.trim();
  if (secret && secret.length >= 32) {
    return new TextEncoder().encode(secret);
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "JWT_SECRET must be set to at least 32 characters in production.",
    );
  }
  return new TextEncoder().encode(DEV_FALLBACK);
}
