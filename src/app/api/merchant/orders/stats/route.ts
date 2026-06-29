import { NextResponse } from "next/server";
import {
  parseUserId,
  requireMerchant,
} from "@/server/auth/requireAuth";
import { getMerchantOrderStats } from "@/server/orders/ordersRepository";

export async function GET() {
  const session = await requireMerchant();
  if (session instanceof NextResponse) return session;

  try {
    const data = await getMerchantOrderStats(parseUserId(session));
    return NextResponse.json({ data });
  } catch {
    return NextResponse.json(
      { error: "Failed to load order stats." },
      { status: 500 },
    );
  }
}
