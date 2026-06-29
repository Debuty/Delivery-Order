import { NextResponse } from "next/server";
import { ZodError } from "zod";
import {
  parseUserId,
  requireDriver,
} from "@/server/auth/requireAuth";
import { updateAssignmentStatus } from "@/server/assignments/assignmentsRepository";
import { serviceErrorResponse } from "@/server/http/serviceError";
import { validationErrorResponse } from "@/server/http/validationError";
import { updateAssignmentStatusSchema } from "@/server/orders/schemas";

type RouteContext = {
  params: Promise<{ assignmentId: string }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  const session = await requireDriver();
  if (session instanceof NextResponse) return session;

  const { assignmentId: assignmentIdRaw } = await context.params;
  const assignmentId = Number(assignmentIdRaw);
  if (!Number.isInteger(assignmentId)) {
    return NextResponse.json({ error: "Invalid assignment id." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  try {
    const parsed = updateAssignmentStatusSchema.parse(body);
    const data = await updateAssignmentStatus(
      parseUserId(session),
      assignmentId,
      parsed,
    );
    return NextResponse.json({ data });
  } catch (e) {
    if (e instanceof ZodError) return validationErrorResponse(e);
    const mapped = serviceErrorResponse(e);
    if (mapped) return mapped;
    return NextResponse.json(
      { error: "Failed to update assignment status." },
      { status: 500 },
    );
  }
}
