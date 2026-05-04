import { getDb } from "@/lib/db";
import { createOrdersRepository } from "@/features/orders/repositories/ordersRepository";
import type { CreateOrderInput, Order } from "@/features/orders/types";

export class OrdersServiceError extends Error {
  constructor(
    message: string,
    public readonly code: "NOT_FOUND" | "INVALID_STATE" | "VALIDATION",
  ) {
    super(message);
    this.name = "OrdersServiceError";
  }
}

function createOrdersServiceInternal(db = getDb()) {
  const orders = createOrdersRepository(db);

  return {
    async listOrders(): Promise<Order[]> {
      return orders.findAll();
    },

    async createOrder(input: CreateOrderInput): Promise<Order> {
      const title = input.title?.trim() ?? "";
      if (!title) {
        throw new OrdersServiceError("Title is required", "VALIDATION");
      }
      return orders.insert({ title });
    },

    async acceptOrder(orderId: string): Promise<Order> {
      const order = await orders.findById(orderId);
      if (!order) {
        throw new OrdersServiceError("Order not found", "NOT_FOUND");
      }
      if (order.status !== "new") {
        throw new OrdersServiceError("Only new orders can be accepted", "INVALID_STATE");
      }
      const updated = await orders.updateStatus(orderId, "accepted");
      if (!updated) throw new OrdersServiceError("Order not found", "NOT_FOUND");
      return updated;
    },

    async deliverOrder(orderId: string): Promise<Order> {
      const order = await orders.findById(orderId);
      if (!order) {
        throw new OrdersServiceError("Order not found", "NOT_FOUND");
      }
      if (order.status !== "accepted") {
        throw new OrdersServiceError("Only accepted orders can be delivered", "INVALID_STATE");
      }
      const updated = await orders.updateStatus(orderId, "delivered");
      if (!updated) throw new OrdersServiceError("Order not found", "NOT_FOUND");
      return updated;
    },
  };
}

export type OrdersService = ReturnType<typeof createOrdersServiceInternal>;

/** Single instance for API routes; pass deps in tests via `createOrdersServiceForTests`. */
export const ordersService: OrdersService = createOrdersServiceInternal();

export function createOrdersServiceForTests(db: Parameters<typeof createOrdersServiceInternal>[0]) {
  return createOrdersServiceInternal(db);
}
