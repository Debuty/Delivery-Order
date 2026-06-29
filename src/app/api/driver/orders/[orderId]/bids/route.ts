import { NextResponse } from "next/server";
import { ZodError } from "zod";
import {
  parseUserId,
  requireDriver,
} from "@/server/auth/requireAuth";
import { serviceErrorResponse } from "@/server/http/serviceError";
import { validationErrorResponse } from "@/server/http/validationError";
import { placeBidSchema } from "@/server/orders/schemas";
import { createOffer } from "@/server/offers/offersRepository";

type RouteContext = {
  params: Promise<{ orderId: string }>;
};

export async function POST(request: Request, context: RouteContext) {
  const session = await requireDriver();
  if (session instanceof NextResponse) return session;

  const { orderId: orderIdRaw } = await context.params;
  const orderId = Number(orderIdRaw);
  if (!Number.isInteger(orderId)) {
    return NextResponse.json({ error: "Invalid order id." }, { status: 400 });
  }

  let body: unknown = {};
  try {
    const text = await request.text();
    if (text) body = JSON.parse(text);
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  try {
    const parsed = placeBidSchema.parse(body);
    const data = await createOffer(parseUserId(session), orderId, parsed);
    return NextResponse.json({ data }, { status: 201 });
  } catch (e) {
    if (e instanceof ZodError) return validationErrorResponse(e);
    const mapped = serviceErrorResponse(e);
    if (mapped) return mapped;
    return NextResponse.json(
      { error: "Failed to place bid." },
      { status: 500 },
    );
  }
}
