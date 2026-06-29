import { NextResponse } from "next/server";
import { ZodError } from "zod";
import {
  parseUserId,
  requireMerchant,
} from "@/server/auth/requireAuth";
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

    const result = await listMerchantBids(parseUserId(session), pagination);
    return NextResponse.json(result);
  } catch (e) {
    if (e instanceof ZodError) return validationErrorResponse(e);
    return NextResponse.json(
      { error: "Failed to list bids." },
      { status: 500 },
    );
  }
}
