import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { parseUserId, requireMerchant } from "@/server/auth/requireAuth";
import { paginationQuerySchema } from "@/server/http/pagination";
import { validationErrorResponse } from "@/server/http/validationError";
import { searchParamsFromRequest } from "@/server/http/parseQuery";
import { listMerchantBids } from "@/server/offers/offersRepository";

export async function GET(request: Request) {
  const session = await requireMerchant();
  if (session instanceof NextResponse) return session;

  try {
    const params = searchParamsFromRequest(request);
    const pagination = paginationQuerySchema.parse({
      page: params.get("page") ?? undefined,
      pageSize: params.get("pageSize") ?? undefined,
    });
    const orderIdRaw = params.get("orderId");
    const orderId = orderIdRaw ? Number(orderIdRaw) : undefined;

    if (orderIdRaw && (!Number.isInteger(orderId) || Number(orderId) <= 0)) {
      return NextResponse.json(
        { error: "orderId must be a positive integer." },
        { status: 422 },
      );
    }

    const result = await listMerchantBids(parseUserId(session), {
      ...pagination,
      orderId,
    });
    return NextResponse.json(result);
  } catch (e) {
    if (e instanceof ZodError) return validationErrorResponse(e);
    return NextResponse.json(
      { error: "Failed to list bids." },
      { status: 500 },
    );
  }
}
