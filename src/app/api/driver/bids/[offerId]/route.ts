import { NextResponse } from "next/server";
import {
  parseUserId,
  requireDriver,
} from "@/server/auth/requireAuth";
import { findOfferForDriver } from "@/server/offers/offersRepository";

type RouteContext = {
  params: Promise<{ offerId: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const session = await requireDriver();
  if (session instanceof NextResponse) return session;

  const { offerId: offerIdRaw } = await context.params;
  const offerId = Number(offerIdRaw);
  if (!Number.isInteger(offerId)) {
    return NextResponse.json({ error: "Invalid offer id." }, { status: 400 });
  }

  try {
    const data = await findOfferForDriver(offerId, parseUserId(session));
    if (!data) {
      return NextResponse.json({ error: "Bid not found." }, { status: 404 });
    }
    return NextResponse.json({ data });
  } catch {
    return NextResponse.json(
      { error: "Failed to load bid." },
      { status: 500 },
    );
  }
}
