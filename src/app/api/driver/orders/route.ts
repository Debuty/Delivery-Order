import { NextResponse } from "next/server";
import { ZodError } from "zod";
import {
  parseUserId,
  requireDriver,
} from "@/server/auth/requireAuth";
import { paginationQuerySchema } from "@/server/http/pagination";
import { validationErrorResponse } from "@/server/http/validationError";
import { searchParamsFromRequest } from "@/server/http/parseQuery";
import { listPendingOrdersForDrivers } from "@/server/orders/ordersRepository";

export async function GET(request: Request) {
  const session = await requireDriver();
  if (session instanceof NextResponse) return session;

  try {
    const params = searchParamsFromRequest(request);
    const pagination = paginationQuerySchema.parse({
      page: params.get("page") ?? undefined,
      pageSize: params.get("pageSize") ?? undefined,
    });

    const result = await listPendingOrdersForDrivers(
      parseUserId(session),
      pagination,
    );
    return NextResponse.json(result);
  } catch (e) {
    if (e instanceof ZodError) return validationErrorResponse(e);
    return NextResponse.json(
      { error: "Failed to list orders." },
      { status: 500 },
    );
  }
}
