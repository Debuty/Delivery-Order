import "server-only";
import type { Pool, PoolClient } from "pg";
import { getPostgresPool, withTransaction } from "@/server/db/postgresPool";

export type DbContext = {
  postgres: {
    getPool: () => Pool;
    withTransaction: <T>(fn: (client: PoolClient) => Promise<T>) => Promise<T>;
  };
};

const defaultContext: DbContext = {
  postgres: {
    getPool: getPostgresPool,
    withTransaction,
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
