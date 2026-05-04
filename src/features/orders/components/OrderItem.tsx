import { Order } from "../types";

type OrderItemProps = {
  order: Order;
};

export function OrderItem({ order }: OrderItemProps) {
  return <div className="rounded border p-3">{order.title}</div>;
}
