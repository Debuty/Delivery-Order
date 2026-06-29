import "server-only";
import sql from "mssql";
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
  const pool = await getDb().sqlServer.getPool();
  const tx = new sql.Transaction(pool);
  await tx.begin();

  try {
    const currentResult = await new sql.Request(tx)
      .input("assignmentId", sql.Int, assignmentId)
      .query(`
        SELECT AssignmentID, OrderID, OfferID, DriverID, AgreedPrice, Status,
               PickupTime, DeliveryTime, CurrentLatitude, CurrentLongitude, CreatedDate
        FROM dbo.OrderAssignments
        WHERE AssignmentID = @assignmentId
      `);

    const currentRow = currentResult.recordset[0] as Record<string, unknown> | undefined;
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

    const updateResult = await new sql.Request(tx)
      .input("assignmentId", sql.Int, assignmentId)
      .input("status", sql.NVarChar(20), input.status)
      .query(`
        UPDATE dbo.OrderAssignments
        SET Status = @status,
            PickupTime = CASE
              WHEN @status = 'picked_up' THEN COALESCE(PickupTime, GETUTCDATE())
              ELSE PickupTime
            END,
            DeliveryTime = CASE
              WHEN @status = 'delivered' THEN GETUTCDATE()
              ELSE DeliveryTime
            END,
            UpdatedDate = GETUTCDATE()
        OUTPUT INSERTED.AssignmentID, INSERTED.OrderID, INSERTED.OfferID, INSERTED.DriverID,
               INSERTED.AgreedPrice, INSERTED.Status, INSERTED.PickupTime, INSERTED.DeliveryTime,
               INSERTED.CurrentLatitude, INSERTED.CurrentLongitude, INSERTED.CreatedDate
        WHERE AssignmentID = @assignmentId
      `);

    const order = await findOrderById(current.orderId);
    if (!order) throw new Error("Order not found");

    let orderStatus: DbOrderStatus | null = null;
    if (input.status === "picked_up" || input.status === "in_transit") {
      orderStatus = "in_progress";
    } else if (input.status === "delivered") {
      orderStatus = "completed";
    }

    if (orderStatus && order.status !== orderStatus) {
      await updateOrderStatus(tx, current.orderId, orderStatus);
      await insertOrderStatusHistory(tx, {
        orderId: current.orderId,
        previousStatus: order.status,
        newStatus: orderStatus,
        changedBy: driverId,
        notes: `Assignment ${assignmentId}: ${input.status}`,
      });
    }

    await tx.commit();

    const assignment = mapAssignmentRow(
      updateResult.recordset[0] as Record<string, unknown>,
    );
    return { assignment, orderId: current.orderId };
  } catch (err) {
    await tx.rollback();
    throw err;
  }
}

export async function findAssignmentForDriver(
  assignmentId: number,
  driverId: number,
): Promise<AssignmentRecord | null> {
  const pool = await getDb().sqlServer.getPool();
  const result = await pool
    .request()
    .input("assignmentId", sql.Int, assignmentId)
    .input("driverId", sql.Int, driverId)
    .query(`
      SELECT AssignmentID, OrderID, OfferID, DriverID, AgreedPrice, Status,
             PickupTime, DeliveryTime, CurrentLatitude, CurrentLongitude, CreatedDate
      FROM dbo.OrderAssignments
      WHERE AssignmentID = @assignmentId AND DriverID = @driverId
    `);

  const row = result.recordset[0];
  return row ? mapAssignmentRow(row as Record<string, unknown>) : null;
}
