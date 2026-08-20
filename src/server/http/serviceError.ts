import { NextResponse } from "next/server";
import { AssignmentError } from "@/server/assignments/assignmentsRepository";
import { OfferError } from "@/server/offers/offersRepository";
import { OrderError } from "@/server/orders/ordersRepository";

export function serviceErrorResponse(err: unknown): NextResponse | null {
  if (
    err instanceof OfferError ||
    err instanceof AssignmentError ||
    err instanceof OrderError
  ) {
    const status =
      err.code === "NOT_FOUND"
        ? 404
        : err.code === "FORBIDDEN"
          ? 403
          : err.code === "CONFLICT"
            ? 409
            : 422;
    return NextResponse.json({ error: err.message }, { status });
  }
  return null;
}
