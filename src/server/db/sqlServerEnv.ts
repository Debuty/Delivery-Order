import "server-only";
import { z } from "zod";

function parseEnvBool(value: string | undefined, defaultValue: boolean): boolean {
  if (value === undefined || value === "") return defaultValue;
  const s = value.toLowerCase();
  if (s === "true" || s === "1") return true;
  if (s === "false" || s === "0") return false;
  return defaultValue;
}

const sqlServerEnvSchema = z.object({
  DB_SERVER: z.string().min(1, "DB_SERVER is required"),
  DB_NAME: z.string().min(1, "DB_NAME is required"),
  DB_USER: z.string().min(1, "DB_USER is required"),
  DB_PASSWORD: z.string().min(1, "DB_PASSWORD is required"),
});

type SqlServerEnvBase = z.infer<typeof sqlServerEnvSchema>;

export type SqlServerEnv = SqlServerEnvBase & {
  DB_ENCRYPT: boolean;
  DB_TRUST_SERVER_CERTIFICATE: boolean;
};

function formatEnvConfigError(error: z.ZodError): Error {
  const fields = [
    ...new Set(error.issues.map((issue) => String(issue.path[0] ?? "config"))),
  ];
  return new Error(
    `Missing or invalid database configuration (${fields.join(", ")}). ` +
      "Copy .env.example to .env.local (npm run setup:env), set DB_* values, and restart the dev server.",
  );
}

export function getSqlServerEnv(): SqlServerEnv {
  const parsed = sqlServerEnvSchema.safeParse({
    DB_SERVER: process.env.DB_SERVER,
    DB_NAME: process.env.DB_NAME,
    DB_USER: process.env.DB_USER,
    DB_PASSWORD: process.env.DB_PASSWORD,
  });

  if (!parsed.success) {
    throw formatEnvConfigError(parsed.error);
  }

  return {
    ...parsed.data,
    DB_ENCRYPT: parseEnvBool(process.env.DB_ENCRYPT, true),
    DB_TRUST_SERVER_CERTIFICATE: parseEnvBool(
      process.env.DB_TRUST_SERVER_CERTIFICATE,
      true,
    ),
  };
}
