export type OrderStatus = "new" | "accepted" | "delivered";

export type Order = {
  id: string;
  title: string;
  status: OrderStatus;
  createdAt: string;
};

export type CreateOrderInput = {
  title: string;
};
