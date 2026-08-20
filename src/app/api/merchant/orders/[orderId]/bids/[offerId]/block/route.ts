import { NextResponse } from "next/server";
import { parseUserId, requireMerchant } from "@/server/auth/requireAuth";
import { serviceErrorResponse } from "@/server/http/serviceError";
import { blockOffer } from "@/server/offers/offersRepository";

type RouteContext = {
  params: Promise<{ orderId: string; offerId: string }>;
};

export async function POST(_request: Request, context: RouteContext) {
  const session = await requireMerchant();
  if (session instanceof NextResponse) return session;

  const { offerId: offerIdRaw } = await context.params;
  const offerId = Number(offerIdRaw);
  if (!Number.isInteger(offerId)) {
    return NextResponse.json({ error: "Invalid offer id." }, { status: 400 });
  }

  try {
    const data = await blockOffer(parseUserId(session), offerId);
    return NextResponse.json({ data });
  } catch (e) {
    const mapped = serviceErrorResponse(e);
    if (mapped) return mapped;
    return NextResponse.json(
      { error: "Failed to block offer." },
      { status: 500 },
    );
  }
}
