import "server-only";
import { z } from "zod";

const postgresEnvSchema = z.object({
  DATABASE_URL: z
    .string()
    .min(1, "DATABASE_URL is required")
    .refine(
      (value) =>
        value.startsWith("postgres://") || value.startsWith("postgresql://"),
      "DATABASE_URL must be a postgres connection string",
    ),
});

export type PostgresEnv = z.infer<typeof postgresEnvSchema>;

function formatEnvConfigError(error: z.ZodError): Error {
  const fields = [
    ...new Set(error.issues.map((issue) => String(issue.path[0] ?? "config"))),
  ];
  return new Error(
    `Missing or invalid database configuration (${fields.join(", ")}). ` +
      "Copy .env.example to .env.local, set DATABASE_URL from Neon, and restart the dev server.",
  );
}

export function getPostgresEnv(): PostgresEnv {
  const parsed = postgresEnvSchema.safeParse({
    DATABASE_URL: process.env.DATABASE_URL,
  });

  if (!parsed.success) {
    throw formatEnvConfigError(parsed.error);
  }

  return parsed.data;
}
