import { NextResponse } from "next/server";
import { ZodError } from "zod";
import {
  parseUserId,
  requireDriver,
} from "@/server/auth/requireAuth";
import { paginationQuerySchema } from "@/server/http/pagination";
import { validationErrorResponse } from "@/server/http/validationError";
import { searchParamsFromRequest } from "@/server/http/parseQuery";
import { offerStatusSchema } from "@/server/orders/schemas";
import type { DbOfferStatus } from "@/server/orders/types";
import { listDriverBids } from "@/server/offers/offersRepository";

export async function GET(request: Request) {
  const session = await requireDriver();
  if (session instanceof NextResponse) return session;

  try {
    const params = searchParamsFromRequest(request);
    const pagination = paginationQuerySchema.parse({
      page: params.get("page") ?? undefined,
      pageSize: params.get("pageSize") ?? undefined,
    });

    const statusRaw = params.get("status");
    const status = statusRaw
      ? offerStatusSchema.parse(statusRaw)
      : undefined;

    const result = await listDriverBids(parseUserId(session), {
      ...pagination,
      status: status as DbOfferStatus | undefined,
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
