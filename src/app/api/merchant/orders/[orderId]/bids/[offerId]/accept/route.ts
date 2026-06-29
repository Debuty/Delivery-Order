import { NextResponse } from "next/server";
import {
  parseUserId,
  requireMerchant,
} from "@/server/auth/requireAuth";
import { serviceErrorResponse } from "@/server/http/serviceError";
import { acceptOffer } from "@/server/offers/offersRepository";

type RouteContext = {
  params: Promise<{ orderId: string; offerId: string }>;
};

export async function POST(_request: Request, context: RouteContext) {
  const session = await requireMerchant();
  if (session instanceof NextResponse) return session;

  const { orderId: orderIdRaw, offerId: offerIdRaw } = await context.params;
  const orderId = Number(orderIdRaw);
  const offerId = Number(offerIdRaw);

  if (!Number.isInteger(orderId) || !Number.isInteger(offerId)) {
    return NextResponse.json({ error: "Invalid id." }, { status: 400 });
  }

  try {
    const data = await acceptOffer(parseUserId(session), orderId, offerId);
    return NextResponse.json({ data });
  } catch (e) {
    const mapped = serviceErrorResponse(e);
    if (mapped) return mapped;
    return NextResponse.json(
      { error: "Failed to accept bid." },
      { status: 500 },
    );
  }
}
