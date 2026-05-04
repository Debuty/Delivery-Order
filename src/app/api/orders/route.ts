import { NextResponse } from "next/server";
import { ordersService, OrdersServiceError } from "@/features/orders/services/ordersService";

export async function GET() {
  try {
    const data = await ordersService.listOrders();
    return NextResponse.json({ data });
  } catch {
    return NextResponse.json({ message: "Failed to list orders" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { title?: string };
    const order = await ordersService.createOrder({ title: body.title ?? "" });
    return NextResponse.json({ data: order }, { status: 201 });
  } catch (e) {
    if (e instanceof OrdersServiceError) {
      const status =
        e.code === "VALIDATION" ? 400 : e.code === "NOT_FOUND" ? 404 : 409;
      return NextResponse.json({ message: e.message }, { status });
    }
    return NextResponse.json({ message: "Failed to create order" }, { status: 500 });
  }
}
