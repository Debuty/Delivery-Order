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

const transitions: Record<DbAssignmentStatus, DbAssignmentStatus[]> = {
  assigned: ["picked_up"],
  picked_up: ["in_transit"],
  in_transit: ["delivered"],
  delivered: [],
};

export async function updateAssignmentStatus(
  driverId: number,
  assignmentId: number,
  input: UpdateAssignmentStatusInput,
): Promise<{ assignment: AssignmentRecord; orderId: number }> {
  return getDb().postgres.withTransaction(async (client) => {
    const currentResult = await client.query(
      `
        SELECT "AssignmentID", "OrderID", "OfferID", "DriverID", "AgreedPrice", "Status",
               "PickupTime", "DeliveryTime", "CurrentLatitude", "CurrentLongitude", "CreatedDate"
        FROM "OrderAssignments"
        WHERE "AssignmentID" = $1
      `,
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

    const allowed = transitions[current.status];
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
        RETURNING "AssignmentID", "OrderID", "OfferID", "DriverID",
                  "AgreedPrice", "Status", "PickupTime", "DeliveryTime",
                  "CurrentLatitude", "CurrentLongitude", "CreatedDate"
      `,
      [input.status, assignmentId],
    );

    const order = await findOrderById(current.orderId);
    if (!order) throw new Error("Order not found");

    let orderStatus: DbOrderStatus | null = null;
    if (input.status === "picked_up" || input.status === "in_transit") {
      orderStatus = "in_progress";
    } else if (input.status === "delivered") {
      orderStatus = "completed";
    }

    if (orderStatus && order.status !== orderStatus) {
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

export async function findAssignmentForDriver(
  assignmentId: number,
  driverId: number,
): Promise<AssignmentRecord | null> {
  const pool = getDb().postgres.getPool();
  const result = await pool.query(
    `
      SELECT "AssignmentID", "OrderID", "OfferID", "DriverID", "AgreedPrice", "Status",
             "PickupTime", "DeliveryTime", "CurrentLatitude", "CurrentLongitude", "CreatedDate"
      FROM "OrderAssignments"
      WHERE "AssignmentID" = $1 AND "DriverID" = $2
    `,
    [assignmentId, driverId],
  );

  const row = result.rows[0];
  return row ? mapAssignmentRow(row as Record<string, unknown>) : null;
}
