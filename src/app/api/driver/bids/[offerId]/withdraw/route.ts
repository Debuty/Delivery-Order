import { NextResponse } from "next/server";
import { parseUserId, requireDriver } from "@/server/auth/requireAuth";
import { serviceErrorResponse } from "@/server/http/serviceError";
import { withdrawOffer } from "@/server/offers/offersRepository";

type RouteContext = {
  params: Promise<{ offerId: string }>;
};

export async function POST(_request: Request, context: RouteContext) {
  const session = await requireDriver();
  if (session instanceof NextResponse) return session;

  const { offerId: offerIdRaw } = await context.params;
  const offerId = Number(offerIdRaw);
  if (!Number.isInteger(offerId)) {
    return NextResponse.json({ error: "Invalid offer id." }, { status: 400 });
  }

  try {
    const data = await withdrawOffer(parseUserId(session), offerId);
    return NextResponse.json({ data });
  } catch (e) {
    const mapped = serviceErrorResponse(e);
    if (mapped) return mapped;
    return NextResponse.json(
      { error: "Failed to withdraw offer." },
      { status: 500 },
    );
  }
}
