import { NextResponse } from "next/server";
import { ZodError } from "zod";
import {
  parseUserId,
  requireMerchant,
} from "@/server/auth/requireAuth";
import { paginationQuerySchema } from "@/server/http/pagination";
import { validationErrorResponse } from "@/server/http/validationError";
import { searchParamsFromRequest } from "@/server/http/parseQuery";
import {
  createOrderSchema,
  orderStatusSchema,
} from "@/server/orders/schemas";
import {
  createOrder,
  listMerchantOrders,
} from "@/server/orders/ordersRepository";
import type { DbOrderStatus } from "@/server/orders/types";

export async function GET(request: Request) {
  const session = await requireMerchant();
  if (session instanceof NextResponse) return session;

  try {
    const params = searchParamsFromRequest(request);
    const pagination = paginationQuerySchema.parse({
      page: params.get("page") ?? undefined,
      pageSize: params.get("pageSize") ?? undefined,
    });
    
    const statusRaw = params.get("status");
    const status = statusRaw
      ? orderStatusSchema.parse(statusRaw)
      : undefined;
    
    const result = await listMerchantOrders(parseUserId(session), {
      status: status as DbOrderStatus | undefined,
      page: pagination.page,
      pageSize: pagination.pageSize,
    });
 
    return NextResponse.json(result);
  } catch (e) {
    if (e instanceof ZodError) return validationErrorResponse(e);
    return NextResponse.json(
      { error: "Failed to list orders." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const session = await requireMerchant();
  if (session instanceof NextResponse) return session;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  try {
    const parsed = createOrderSchema.parse(body);
    const data = await createOrder(parseUserId(session), parsed);
    return NextResponse.json({ data }, { status: 201 });
  } catch (e) {
    if (e instanceof ZodError) return validationErrorResponse(e);
    return NextResponse.json(
      { error: "Failed to create order." },
      { status: 500 },
    );
  }
}
