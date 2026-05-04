import { NextResponse } from "next/server";
import { ordersService, OrdersServiceError } from "@/features/orders/services/ordersService";

type Context = {
  params: Promise<{ id: string }>;
};

export async function POST(_request: Request, context: Context) {
  const { id } = await context.params;
  try {
    const data = await ordersService.deliverOrder(id);
    return NextResponse.json({ data });
  } catch (e) {
    if (e instanceof OrdersServiceError) {
      const status =
        e.code === "NOT_FOUND" ? 404 : e.code === "INVALID_STATE" ? 409 : 400;
      return NextResponse.json({ message: e.message }, { status });
    }
    return NextResponse.json({ message: "Failed to deliver order" }, { status: 500 });
  }
}
