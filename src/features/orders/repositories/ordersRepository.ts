import type { DbContext } from "@/lib/db";
import type { CreateOrderInput, Order, OrderStatus } from "@/features/orders/types";

/**
 * All persistence for orders lives here.
 * Replace the in-memory maps below with Prisma/Drizzle calls using `db`
 * when you connect a real database.
 */
export function createOrdersRepository(_db: DbContext) {
  // Dev/demo store (resets on cold start in serverless — swap for real DB in prod)
  const ordersById = new Map<string, Order>();

  return {
    async findAll(): Promise<Order[]> {
      return [...ordersById.values()].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
    },

    async findById(id: string): Promise<Order | null> {
      return ordersById.get(id) ?? null;
    },

    async insert(input: CreateOrderInput): Promise<Order> {
      const id = crypto.randomUUID();
      const order: Order = {
        id,
        title: input.title.trim(),
        status: "new",
        createdAt: new Date().toISOString(),
      };
      ordersById.set(id, order);
      return order;
    },

    async updateStatus(id: string, status: OrderStatus): Promise<Order | null> {
      const existing = ordersById.get(id);
      if (!existing) return null;
      const updated: Order = { ...existing, status };
      ordersById.set(id, updated);
      return updated;
    },
  };
}

export type OrdersRepository = ReturnType<typeof createOrdersRepository>;
