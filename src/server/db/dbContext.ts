import "server-only";
import type sql from "mssql";
import { getSqlServerPool } from "@/server/db/sqlServerPool";

export type DbContext = {
  sqlServer: {
    getPool: () => Promise<sql.ConnectionPool>;
  };
};

const defaultContext: DbContext = {
  sqlServer: {
    getPool: getSqlServerPool,
  },
};

let dbContext: DbContext = defaultContext;

export function getDb(): DbContext {
  return dbContext;
}

/** Useful in tests to inject a mock context */
export function setDbContext(ctx: DbContext): void {
  dbContext = ctx;
}
