/**
 * Shared database infrastructure.
 * When you add Prisma (or Drizzle, etc.), export a singleton client here
 * and pass it into repositories via `DbContext`.
 */
export type DbContext = {
  // Example after adding Prisma: prisma: PrismaClient
};

let dbContext: DbContext = {};

export function getDb(): DbContext {
  return dbContext;
}

/** Useful in tests to inject a mock context */
export function setDbContext(ctx: DbContext): void {
  dbContext = ctx;
}
