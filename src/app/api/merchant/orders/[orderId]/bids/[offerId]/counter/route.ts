import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { parseUserId, requireMerchant } from "@/server/auth/requireAuth";
import { serviceErrorResponse } from "@/server/http/serviceError";
import { validationErrorResponse } from "@/server/http/validationError";
import { counterOfferSchema } from "@/server/orders/schemas";
import { counterOffer } from "@/server/offers/offersRepository";

type RouteContext = {
  params: Promise<{ orderId: string; offerId: string }>;
};

export async function POST(request: Request, context: RouteContext) {
  const session = await requireMerchant();
  if (session instanceof NextResponse) return session;

  const { offerId: offerIdRaw } = await context.params;
  const offerId = Number(offerIdRaw);
  if (!Number.isInteger(offerId)) {
    return NextResponse.json({ error: "Invalid offer id." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  try {
    const parsed = counterOfferSchema.parse(body);
    const data = await counterOffer(parseUserId(session), offerId, parsed);
    return NextResponse.json({ data });
  } catch (e) {
    if (e instanceof ZodError) return validationErrorResponse(e);
    const mapped = serviceErrorResponse(e);
    if (mapped) return mapped;
    return NextResponse.json(
      { error: "Failed to counter offer." },
      { status: 500 },
    );
  }
}
