import { NextResponse } from "next/server";
import { parseUserId, requireMerchant } from "@/server/auth/requireAuth";
import { cancelAssignmentByMerchant } from "@/server/assignments/assignmentsRepository";
import { serviceErrorResponse } from "@/server/http/serviceError";

type RouteContext = {
  params: Promise<{ assignmentId: string }>;
};

export async function POST(_request: Request, context: RouteContext) {
  const session = await requireMerchant();
  if (session instanceof NextResponse) return session;

  const { assignmentId: assignmentIdRaw } = await context.params;
  const assignmentId = Number(assignmentIdRaw);
  if (!Number.isInteger(assignmentId)) {
    return NextResponse.json({ error: "Invalid assignment id." }, { status: 400 });
  }

  try {
    const data = await cancelAssignmentByMerchant(
      parseUserId(session),
      assignmentId,
    );
    return NextResponse.json({ data });
  } catch (e) {
    const mapped = serviceErrorResponse(e);
    if (mapped) return mapped;
    return NextResponse.json(
      { error: "Failed to cancel assignment." },
      { status: 500 },
    );
  }
}
