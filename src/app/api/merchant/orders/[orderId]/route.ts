import { NextResponse } from "next/server";
import { parseUserId, requireMerchant } from "@/server/auth/requireAuth";
import { serviceErrorResponse } from "@/server/http/serviceError";
import { findMerchantOrderDetail } from "@/server/orders/ordersRepository";

type RouteContext = {
  params: Promise<{ orderId: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const session = await requireMerchant();
  if (session instanceof NextResponse) return session;

  const { orderId: orderIdRaw } = await context.params;
  const orderId = Number(orderIdRaw);
  if (!Number.isInteger(orderId) || orderId <= 0) {
    return NextResponse.json({ error: "Invalid order id." }, { status: 400 });
  }

  try {
    const data = await findMerchantOrderDetail(orderId, parseUserId(session));
    return NextResponse.json({ data });
  } catch (e) {
    const mapped = serviceErrorResponse(e);
    if (mapped) return mapped;
    return NextResponse.json(
      { error: "Failed to load order." },
      { status: 500 },
    );
  }
}
