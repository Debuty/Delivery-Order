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
  DB_SERVER: z.string().min(1),
  DB_NAME: z.string().min(1),
  DB_USER: z.string().min(1),
  DB_PASSWORD: z.string().min(1, "DB_PASSWORD is required"),
});

type SqlServerEnvBase = z.infer<typeof sqlServerEnvSchema>;

export type SqlServerEnv = SqlServerEnvBase & {
  DB_ENCRYPT: boolean;
  DB_TRUST_SERVER_CERTIFICATE: boolean;
};

export function getSqlServerEnv(): SqlServerEnv {
  const base = sqlServerEnvSchema.parse({
    DB_SERVER: process.env.DB_SERVER ?? "localhost\\SQLEXPRESS",
    DB_NAME: process.env.DB_NAME ?? "DeliveryApp",
    DB_USER: process.env.DB_USER ?? "Mostafa",
    DB_PASSWORD: process.env.DB_PASSWORD,
  });
  return {
    ...base,
    DB_ENCRYPT: parseEnvBool(process.env.DB_ENCRYPT, true),
    DB_TRUST_SERVER_CERTIFICATE: parseEnvBool(
      process.env.DB_TRUST_SERVER_CERTIFICATE,
      true,
    ),
  };
}
