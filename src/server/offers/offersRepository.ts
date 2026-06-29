import "server-only";
import sql from "mssql";
import { getDb } from "@/lib/db";
import {
  buildPaginationMeta,
  paginationOffset,
  type PaginationMeta,
} from "@/server/http/pagination";
import {
  findOrderById,
  insertOrderStatusHistory,
  updateOrderStatus,
} from "@/server/orders/ordersRepository";
import type { PlaceBidInput } from "@/server/orders/schemas";
import type {
  AssignmentRecord,
  DbAssignmentStatus,
  DbOfferStatus,
  DriverBidDetail,
  OfferRecord,
  OrderRecord,
} from "@/server/orders/types";

function toIso(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function mapOfferRow(row: Record<string, unknown>): OfferRecord {
  return {
    offerId: Number(row.OfferID),
    orderId: Number(row.OrderID),
    driverId: Number(row.DriverID),
    driverName: String(row.DriverName ?? ""),
    proposedPrice: Number(row.ProposedPrice),
    status: String(row.Status) as DbOfferStatus,
    deliveryNotes: row.DeliveryNotes ? String(row.DeliveryNotes) : null,
    createdAt: toIso(row.CreatedDate as Date | string),
    merchantOfferedPrice:
      row.MerchantOfferedPrice !== undefined && row.MerchantOfferedPrice !== null
        ? Number(row.MerchantOfferedPrice)
        : undefined,
    orderStatus:
      row.OrderStatus !== undefined && row.OrderStatus !== null
        ? (String(row.OrderStatus) as OrderRecord["status"])
        : undefined,
  };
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

export async function listMerchantBids(
  merchantId: number,
  options: { page: number; pageSize: number },
): Promise<{ data: OfferRecord[]; meta: PaginationMeta }> {
  const pool = await getDb().sqlServer.getPool();
  const { offset, limit } = paginationOffset(options.page, options.pageSize);

  const countResult = await pool
    .request()
    .input("merchantId", sql.Int, merchantId)
    .query(`
      SELECT COUNT(*) AS Total
      FROM dbo.Offers f
      INNER JOIN dbo.Orders o ON o.OrderID = f.OrderID
      WHERE o.MerchantID = @merchantId
    `);
  const total = Number(countResult.recordset[0]?.Total ?? 0);

  const listResult = await pool
    .request()
    .input("merchantId", sql.Int, merchantId)
    .input("offset", sql.Int, offset)
    .input("limit", sql.Int, limit)
    .query(`
      SELECT
        f.OfferID, f.OrderID, f.DriverID, f.ProposedPrice, f.Status, f.DeliveryNotes, f.CreatedDate,
        u.FullName AS DriverName,
        o.MerchantOfferedPrice, o.Status AS OrderStatus
      FROM dbo.Offers f
      INNER JOIN dbo.Orders o ON o.OrderID = f.OrderID
      INNER JOIN dbo.Users u ON u.UserID = f.DriverID
      WHERE o.MerchantID = @merchantId
      ORDER BY f.CreatedDate DESC
      OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
    `);

  return {
    data: listResult.recordset.map((row) =>
      mapOfferRow(row as Record<string, unknown>),
    ),
    meta: buildPaginationMeta(options.page, options.pageSize, total),
  };
}

export async function listDriverBids(
  driverId: number,
  options: { page: number; pageSize: number },
): Promise<{ data: OfferRecord[]; meta: PaginationMeta }> {
  const pool = await getDb().sqlServer.getPool();
  const { offset, limit } = paginationOffset(options.page, options.pageSize);

  const countResult = await pool
    .request()
    .input("driverId", sql.Int, driverId)
    .query(`SELECT COUNT(*) AS Total FROM dbo.Offers WHERE DriverID = @driverId`);
  const total = Number(countResult.recordset[0]?.Total ?? 0);

  const listResult = await pool
    .request()
    .input("driverId", sql.Int, driverId)
    .input("offset", sql.Int, offset)
    .input("limit", sql.Int, limit)
    .query(`
      SELECT
        f.OfferID, f.OrderID, f.DriverID, f.ProposedPrice, f.Status, f.DeliveryNotes, f.CreatedDate,
        u.FullName AS DriverName,
        o.MerchantOfferedPrice, o.Status AS OrderStatus
      FROM dbo.Offers f
      INNER JOIN dbo.Users u ON u.UserID = f.DriverID
      INNER JOIN dbo.Orders o ON o.OrderID = f.OrderID
      WHERE f.DriverID = @driverId
      ORDER BY f.CreatedDate DESC
      OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
    `);

  return {
    data: listResult.recordset.map((row) =>
      mapOfferRow(row as Record<string, unknown>),
    ),
    meta: buildPaginationMeta(options.page, options.pageSize, total),
  };
}

export async function findOfferForMerchant(
  offerId: number,
  merchantId: number,
): Promise<OfferRecord | null> {
  const pool = await getDb().sqlServer.getPool();
  const result = await pool
    .request()
    .input("offerId", sql.Int, offerId)
    .input("merchantId", sql.Int, merchantId)
    .query(`
      SELECT
        f.OfferID, f.OrderID, f.DriverID, f.ProposedPrice, f.Status, f.DeliveryNotes, f.CreatedDate,
        u.FullName AS DriverName,
        o.MerchantOfferedPrice, o.Status AS OrderStatus
      FROM dbo.Offers f
      INNER JOIN dbo.Orders o ON o.OrderID = f.OrderID
      INNER JOIN dbo.Users u ON u.UserID = f.DriverID
      WHERE f.OfferID = @offerId AND o.MerchantID = @merchantId
    `);

  const row = result.recordset[0];
  return row ? mapOfferRow(row as Record<string, unknown>) : null;
}

export async function findOfferForDriver(
  offerId: number,
  driverId: number,
): Promise<DriverBidDetail | null> {
  const pool = await getDb().sqlServer.getPool();
  const offerResult = await pool
    .request()
    .input("offerId", sql.Int, offerId)
    .input("driverId", sql.Int, driverId)
    .query(`
      SELECT
        f.OfferID, f.OrderID, f.DriverID, f.ProposedPrice, f.Status, f.DeliveryNotes, f.CreatedDate,
        u.FullName AS DriverName
      FROM dbo.Offers f
      INNER JOIN dbo.Users u ON u.UserID = f.DriverID
      WHERE f.OfferID = @offerId AND f.DriverID = @driverId
    `);

  const offerRow = offerResult.recordset[0];
  if (!offerRow) return null;

  const order = await findOrderById(Number(offerRow.OrderID));
  if (!order) return null;

  const assignmentResult = await pool
    .request()
    .input("offerId", sql.Int, offerId)
    .query(`
      SELECT AssignmentID, OrderID, OfferID, DriverID, AgreedPrice, Status,
             PickupTime, DeliveryTime, CurrentLatitude, CurrentLongitude, CreatedDate
      FROM dbo.OrderAssignments
      WHERE OfferID = @offerId
    `);

  const assignmentRow = assignmentResult.recordset[0];

  return {
    ...mapOfferRow(offerRow as Record<string, unknown>),
    order,
    assignment: assignmentRow
      ? mapAssignmentRow(assignmentRow as Record<string, unknown>)
      : null,
  };
}

export async function createOffer(
  driverId: number,
  orderId: number,
  input: PlaceBidInput,
): Promise<OfferRecord> {
  const order = await findOrderById(orderId);
  if (!order) {
    throw new OfferError("NOT_FOUND", "Order not found.");
  }
  if (order.status !== "pending") {
    throw new OfferError("INVALID_STATE", "Only pending orders accept bids.");
  }

  const pool = await getDb().sqlServer.getPool();
  try {
    const result = await pool
      .request()
      .input("orderId", sql.Int, orderId)
      .input("driverId", sql.Int, driverId)
      .input("proposedPrice", sql.Decimal(10, 2), order.merchantOfferedPrice)
      .input("deliveryNotes", sql.NVarChar(500), input.deliveryNotes ?? null)
      .query(`
        INSERT INTO dbo.Offers (OrderID, DriverID, ProposedPrice, DeliveryNotes, Status)
        OUTPUT INSERTED.OfferID
        VALUES (@orderId, @driverId, @proposedPrice, @deliveryNotes, 'pending')
      `);

    const offerId = Number(result.recordset[0].OfferID);
    const detail = await findOfferForDriver(offerId, driverId);
    if (!detail) throw new Error("Failed to load created offer");
    return detail;
  } catch (err) {
    if (isUniqueViolation(err)) {
      throw new OfferError("CONFLICT", "You already placed a bid on this order.");
    }
    throw err;
  }
}

export class OfferError extends Error {
  constructor(
    public readonly code: "NOT_FOUND" | "INVALID_STATE" | "CONFLICT",
    message: string,
  ) {
    super(message);
    this.name = "OfferError";
  }
}

function isUniqueViolation(err: unknown): boolean {
  const e = err as { number?: number };
  return e?.number === 2627 || e?.number === 2601;
}

export async function acceptOffer(
  merchantId: number,
  orderId: number,
  offerId: number,
): Promise<{ order: OrderRecord; assignment: AssignmentRecord; offer: OfferRecord }> {
  const pool = await getDb().sqlServer.getPool();
  const tx = new sql.Transaction(pool);
  await tx.begin();

  try {
    const orderResult = await new sql.Request(tx)
      .input("orderId", sql.Int, orderId)
      .input("merchantId", sql.Int, merchantId)
      .query(`
        SELECT OrderID, Status, MerchantID FROM dbo.Orders
        WHERE OrderID = @orderId AND MerchantID = @merchantId
      `);

    const orderRow = orderResult.recordset[0] as
      | { OrderID: number; Status: string; MerchantID: number }
      | undefined;
    if (!orderRow) {
      throw new OfferError("NOT_FOUND", "Order not found.");
    }
    if (orderRow.Status !== "pending") {
      throw new OfferError("INVALID_STATE", "Only pending orders can accept bids.");
    }

    const offerResult = await new sql.Request(tx)
      .input("offerId", sql.Int, offerId)
      .input("orderId", sql.Int, orderId)
      .query(`
        SELECT OfferID, OrderID, DriverID, ProposedPrice, Status
        FROM dbo.Offers
        WHERE OfferID = @offerId AND OrderID = @orderId
      `);

    const offerRow = offerResult.recordset[0] as
      | {
          OfferID: number;
          OrderID: number;
          DriverID: number;
          ProposedPrice: number;
          Status: string;
        }
      | undefined;
    if (!offerRow) {
      throw new OfferError("NOT_FOUND", "Bid not found.");
    }
    if (offerRow.Status !== "pending") {
      throw new OfferError("INVALID_STATE", "Only pending bids can be accepted.");
    }

    await new sql.Request(tx)
      .input("offerId", sql.Int, offerId)
      .input("orderId", sql.Int, orderId)
      .query(`
        UPDATE dbo.Offers SET Status = 'accepted', UpdatedDate = GETUTCDATE()
        WHERE OfferID = @offerId;
        UPDATE dbo.Offers SET Status = 'rejected', UpdatedDate = GETUTCDATE()
        WHERE OrderID = @orderId AND OfferID <> @offerId AND Status = 'pending';
      `);

    const assignmentInsert = await new sql.Request(tx)
      .input("orderId", sql.Int, orderId)
      .input("offerId", sql.Int, offerId)
      .input("driverId", sql.Int, offerRow.DriverID)
      .input("agreedPrice", sql.Decimal(10, 2), offerRow.ProposedPrice)
      .query(`
        INSERT INTO dbo.OrderAssignments (OrderID, OfferID, DriverID, AgreedPrice, Status)
        OUTPUT INSERTED.AssignmentID, INSERTED.OrderID, INSERTED.OfferID, INSERTED.DriverID,
               INSERTED.AgreedPrice, INSERTED.Status, INSERTED.PickupTime, INSERTED.DeliveryTime,
               INSERTED.CurrentLatitude, INSERTED.CurrentLongitude, INSERTED.CreatedDate
        VALUES (@orderId, @offerId, @driverId, @agreedPrice, 'assigned')
      `);

    await updateOrderStatus(tx, orderId, "accepted");
    await insertOrderStatusHistory(tx, {
      orderId,
      previousStatus: "pending",
      newStatus: "accepted",
      changedBy: merchantId,
      notes: `Bid ${offerId} accepted`,
    });

    await tx.commit();

    const assignment = mapAssignmentRow(
      assignmentInsert.recordset[0] as Record<string, unknown>,
    );
    const order = await findOrderById(orderId);
    const offer = await findOfferForMerchant(offerId, merchantId);

    if (!order || !offer) throw new Error("Failed to load accepted bid result");

    return { order, assignment, offer };
  } catch (err) {
    await tx.rollback();
    throw err;
  }
}
