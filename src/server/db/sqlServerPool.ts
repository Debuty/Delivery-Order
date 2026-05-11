import "server-only";
import sql from "mssql";
import { getSqlServerEnv } from "@/server/db/sqlServerEnv";

let poolPromise: Promise<sql.ConnectionPool> | null = null;

/**
 * Singleton connection pool for SQL Server (Tedious driver).
 * Call from API routes, Server Actions, or other server-only code.
 */
export function getSqlServerPool(): Promise<sql.ConnectionPool> {
  if (!poolPromise) {
    const env = getSqlServerEnv();
    const pool = new sql.ConnectionPool({
      server: env.DB_SERVER,
      database: env.DB_NAME,
      user: env.DB_USER,
      password: env.DB_PASSWORD,
      options: {
        encrypt: env.DB_ENCRYPT,
        trustServerCertificate: env.DB_TRUST_SERVER_CERTIFICATE,
      },
      pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000,
      },
    });
    poolPromise = pool.connect().catch((err) => {
      poolPromise = null;
      throw err;
    });
  }
  return poolPromise;
}
