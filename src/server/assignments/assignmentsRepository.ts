import "server-only";
import { getDb } from "@/lib/db";
import {
  findOrderById,
  insertOrderStatusHistory,
  updateOrderStatus,
} from "@/server/orders/ordersRepository";
import type { UpdateAssignmentStatusInput } from "@/server/orders/schemas";
import type {
  AssignmentRecord,
  DbAssignmentStatus,
  DbOrderStatus,
} from "@/server/orders/types";

function toIso(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function mapAssignmentRow(row: Record<string, unknown>): AssignmentRecord {
  return {
    assignmentId: Number(row.AssignmentID),
    orderId: Number(row.OrderID),
    offerId: Number(row.OfferID),
    driverId: Number(row.DriverID),
    agreedPrice: Number(row.AgreedPrice),
    status: String(row.Status) as DbAssignmentStatus,
    pickupTime: row.PickupTime ? toIso(row.PickupTime as Date | string) : null,
    deliveryTime: row.DeliveryTime
      ? toIso(row.DeliveryTime as Date | string)
      : null,
    currentLatitude:
      row.CurrentLatitude === null || row.CurrentLatitude === undefined
        ? null
        : Number(row.CurrentLatitude),
    currentLongitude:
      row.CurrentLongitude === null || row.CurrentLongitude === undefined
        ? null
        : Number(row.CurrentLongitude),
    assignCount: Number(row.AssignCount ?? 1),
    createdAt: toIso(row.CreatedDate as Date | string),
  };
}

export class AssignmentError extends Error {
  constructor(
    public readonly code: "NOT_FOUND" | "INVALID_STATE" | "FORBIDDEN",
    message: string,
  ) {
    super(message);
    this.name = "AssignmentError";
  }
}

const deliveryTransitions: Record<
  DbAssignmentStatus,
  DbAssignmentStatus[]
> = {
  assigned: ["picked_up", "merchant_cancel", "driver_cancel"],
  picked_up: ["in_transit", "merchant_cancel", "driver_cancel"],
  in_transit: ["delivered", "merchant_cancel", "driver_cancel"],
  delivered: [],
  merchant_cancel: [],
  driver_cancel: [],
};

const assignmentSelect = `
  "AssignmentID", "OrderID", "OfferID", "DriverID", "AgreedPrice", "Status",
  "PickupTime", "DeliveryTime", "CurrentLatitude", "CurrentLongitude",
  "AssignCount", "CreatedDate"
`;

export async function updateAssignmentStatus(
  driverId: number,
  assignmentId: number,
  input: UpdateAssignmentStatusInput,
): Promise<{ assignment: AssignmentRecord; orderId: number }> {
  return getDb().postgres.withTransaction(async (client) => {
    const currentResult = await client.query(
      `SELECT ${assignmentSelect} FROM "OrderAssignments" WHERE "AssignmentID" = $1`,
      [assignmentId],
    );

    const currentRow = currentResult.rows[0] as Record<string, unknown> | undefined;
    if (!currentRow) {
      throw new AssignmentError("NOT_FOUND", "Assignment not found.");
    }

    const current = mapAssignmentRow(currentRow);
    if (current.driverId !== driverId) {
      throw new AssignmentError("FORBIDDEN", "Not your assignment.");
    }

    const allowed = deliveryTransitions[current.status];
    if (!allowed.includes(input.status)) {
      throw new AssignmentError(
        "INVALID_STATE",
        `Cannot change status from ${current.status} to ${input.status}.`,
      );
    }

    const updateResult = await client.query(
      `
        UPDATE "OrderAssignments"
        SET "Status" = $1::varchar(20),
            "PickupTime" = CASE
              WHEN $1::varchar(20) = 'picked_up' THEN COALESCE("PickupTime", NOW())
              ELSE "PickupTime"
            END,
            "DeliveryTime" = CASE
              WHEN $1::varchar(20) = 'delivered' THEN NOW()
              ELSE "DeliveryTime"
            END,
            "UpdatedDate" = NOW()
        WHERE "AssignmentID" = $2
        RETURNING ${assignmentSelect}
      `,
      [input.status, assignmentId],
    );

    const order = await findOrderById(current.orderId);
    if (!order) throw new Error("Order not found");

    const orderStatus = input.status as DbOrderStatus;
    if (order.status !== orderStatus) {
      await updateOrderStatus(client, current.orderId, orderStatus);
      await insertOrderStatusHistory(client, {
        orderId: current.orderId,
        previousStatus: order.status,
        newStatus: orderStatus,
        changedBy: driverId,
        notes: `Assignment ${assignmentId}: ${input.status}`,
      });
    }

    const assignment = mapAssignmentRow(
      updateResult.rows[0] as Record<string, unknown>,
    );
    return { assignment, orderId: current.orderId };
  });
}

async function cancelAssignment(input: {
  assignmentId: number;
  actorId: number;
  role: "merchant" | "driver";
  merchantIdForOrder?: number;
}): Promise<{ assignment: AssignmentRecord; orderId: number }> {
  const cancelStatus: DbAssignmentStatus =
    input.role === "merchant" ? "merchant_cancel" : "driver_cancel";

  return getDb().postgres.withTransaction(async (client) => {
    const currentResult = await client.query(
      `SELECT ${assignmentSelect} FROM "OrderAssignments" WHERE "AssignmentID" = $1`,
      [input.assignmentId],
    );
    const currentRow = currentResult.rows[0] as Record<string, unknown> | undefined;
    if (!currentRow) {
      throw new AssignmentError("NOT_FOUND", "Assignment not found.");
    }

    const current = mapAssignmentRow(currentRow);

    if (input.role === "driver" && current.driverId !== input.actorId) {
      throw new AssignmentError("FORBIDDEN", "Not your assignment.");
    }

    if (input.role === "merchant") {
      const orderOwner = await client.query<{ MerchantID: number }>(
        `SELECT "MerchantID" FROM "Orders" WHERE "OrderID" = $1`,
        [current.orderId],
      );
      if (!orderOwner.rows[0] || orderOwner.rows[0].MerchantID !== input.actorId) {
        throw new AssignmentError("FORBIDDEN", "Not your order.");
      }
    }

    const allowed = deliveryTransitions[current.status];
    if (!allowed.includes(cancelStatus)) {
      throw new AssignmentError(
        "INVALID_STATE",
        `Cannot cancel assignment from status ${current.status}.`,
      );
    }

    const order = await findOrderById(current.orderId);
    if (!order) throw new Error("Order not found");

    const updateResult = await client.query(
      `
        UPDATE "OrderAssignments"
        SET "Status" = $1::varchar(20), "UpdatedDate" = NOW()
        WHERE "AssignmentID" = $2
        RETURNING ${assignmentSelect}
      `,
      [cancelStatus, input.assignmentId],
    );

    await client.query(
      `
        UPDATE "Offers"
        SET "Status" = $1::varchar(20),
            "UpdatedDate" = NOW()
        WHERE "OfferID" = $2
      `,
      [input.role === "merchant" ? "blocked" : "withdrawn", current.offerId],
    );

    await updateOrderStatus(client, current.orderId, "pending");
    await insertOrderStatusHistory(client, {
      orderId: current.orderId,
      previousStatus: order.status,
      newStatus: "pending",
      changedBy: input.actorId,
      notes: `Assignment ${input.assignmentId}: ${cancelStatus}`,
    });

    return {
      assignment: mapAssignmentRow(
        updateResult.rows[0] as Record<string, unknown>,
      ),
      orderId: current.orderId,
    };
  });
}

export async function cancelAssignmentByMerchant(
  merchantId: number,
  assignmentId: number,
): Promise<{ assignment: AssignmentRecord; orderId: number }> {
  return cancelAssignment({
    assignmentId,
    actorId: merchantId,
    role: "merchant",
  });
}

export async function cancelAssignmentByDriver(
  driverId: number,
  assignmentId: number,
): Promise<{ assignment: AssignmentRecord; orderId: number }> {
  return cancelAssignment({
    assignmentId,
    actorId: driverId,
    role: "driver",
  });
}

export async function findAssignmentForDriver(
  assignmentId: number,
  driverId: number,
): Promise<AssignmentRecord | null> {
  const pool = getDb().postgres.getPool();
  const result = await pool.query(
    `
      SELECT ${assignmentSelect}
      FROM "OrderAssignments"
      WHERE "AssignmentID" = $1 AND "DriverID" = $2
    `,
    [assignmentId, driverId],
  );

  const row = result.rows[0];
  return row ? mapAssignmentRow(row as Record<string, unknown>) : null;
}

export async function findAssignmentByOrderId(
  orderId: number,
): Promise<AssignmentRecord | null> {
  const pool = getDb().postgres.getPool();
  const result = await pool.query(
    `SELECT ${assignmentSelect} FROM "OrderAssignments" WHERE "OrderID" = $1`,
    [orderId],
  );
  const row = result.rows[0];
  return row ? mapAssignmentRow(row as Record<string, unknown>) : null;
}
