import "server-only";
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
  options: { orderId?: number; page: number; pageSize: number },
): Promise<{ data: OfferRecord[]; meta: PaginationMeta }> {
  const pool = getDb().postgres.getPool();
  const { offset, limit } = paginationOffset(options.page, options.pageSize);

  const countParams: unknown[] = [merchantId];
  let countSql = `
      SELECT COUNT(*)::int AS "Total"
      FROM "Offers" f
      WHERE EXISTS (
        SELECT 1
        FROM "Orders" o
        WHERE o."OrderID" = f."OrderID" AND o."MerchantID" = $1
      )
    `;

  if (options.orderId !== undefined) {
    countParams.push(options.orderId);
    countSql += ` AND f."OrderID" = $2`;
  }

  const countResult = await pool.query(countSql, countParams);
  const total = Number(countResult.rows[0]?.Total ?? 0);

  const listParams: unknown[] = [merchantId];
  let listSql = `
      SELECT
        f."OfferID", f."OrderID", f."DriverID", f."ProposedPrice", f."Status", f."DeliveryNotes", f."CreatedDate",
        u."FullName" AS "DriverName"
      FROM "Offers" f
      INNER JOIN "Users" u ON u."UserID" = f."DriverID"
      WHERE EXISTS (
        SELECT 1
        FROM "Orders" o
        WHERE o."OrderID" = f."OrderID" AND o."MerchantID" = $1
      )
    `;

  if (options.orderId !== undefined) {
    listParams.push(options.orderId);
    listSql += ` AND f."OrderID" = $${listParams.length}`;
  }

  listParams.push(offset, limit);
  listSql += `
      ORDER BY f."CreatedDate" DESC
      OFFSET $${listParams.length - 1} LIMIT $${listParams.length}
    `;

  const listResult = await pool.query(listSql, listParams);

  return {
    data: listResult.rows.map((row) =>
      mapOfferRow(row as Record<string, unknown>),
    ),
    meta: buildPaginationMeta(options.page, options.pageSize, total),
  };
}

export async function listDriverBids(
  driverId: number,
  options: { page: number; pageSize: number },
): Promise<{ data: OfferRecord[]; meta: PaginationMeta }> {
  const pool = getDb().postgres.getPool();
  const { offset, limit } = paginationOffset(options.page, options.pageSize);

  const countResult = await pool.query(
    `SELECT COUNT(*)::int AS "Total" FROM "Offers" WHERE "DriverID" = $1`,
    [driverId],
  );
  const total = Number(countResult.rows[0]?.Total ?? 0);

  const listResult = await pool.query(
    `
      SELECT
        f."OfferID", f."OrderID", f."DriverID", f."ProposedPrice", f."Status", f."DeliveryNotes", f."CreatedDate",
        u."FullName" AS "DriverName",
        o."MerchantOfferedPrice"
      FROM "Offers" f
      INNER JOIN "Users" u ON u."UserID" = f."DriverID"
      INNER JOIN "Orders" o ON o."OrderID" = f."OrderID"
      WHERE f."DriverID" = $1
      ORDER BY f."CreatedDate" DESC
      OFFSET $2 LIMIT $3
    `,
    [driverId, offset, limit],
  );

  return {
    data: listResult.rows.map((row) =>
      mapOfferRow(row as Record<string, unknown>),
    ),
    meta: buildPaginationMeta(options.page, options.pageSize, total),
  };
}

export async function findOfferForMerchant(
  offerId: number,
  merchantId: number,
): Promise<OfferRecord | null> {
  const pool = getDb().postgres.getPool();
  const result = await pool.query(
    `
      SELECT
        f."OfferID", f."OrderID", f."DriverID", f."ProposedPrice", f."Status", f."DeliveryNotes", f."CreatedDate",
        u."FullName" AS "DriverName",
        o."MerchantOfferedPrice", o."Status" AS "OrderStatus"
      FROM "Offers" f
      INNER JOIN "Orders" o ON o."OrderID" = f."OrderID"
      INNER JOIN "Users" u ON u."UserID" = f."DriverID"
      WHERE f."OfferID" = $1 AND o."MerchantID" = $2
    `,
    [offerId, merchantId],
  );

  const row = result.rows[0];
  return row ? mapOfferRow(row as Record<string, unknown>) : null;
}

export async function findOfferForDriver(
  offerId: number,
  driverId: number,
): Promise<DriverBidDetail | null> {
  const pool = getDb().postgres.getPool();
  const offerResult = await pool.query(
    `
      SELECT
        f."OfferID", f."OrderID", f."DriverID", f."ProposedPrice", f."Status", f."DeliveryNotes", f."CreatedDate",
        u."FullName" AS "DriverName"
      FROM "Offers" f
      INNER JOIN "Users" u ON u."UserID" = f."DriverID"
      WHERE f."OfferID" = $1 AND f."DriverID" = $2
    `,
    [offerId, driverId],
  );

  const offerRow = offerResult.rows[0];
  if (!offerRow) return null;

  const order = await findOrderById(Number(offerRow.OrderID));
  if (!order) return null;

  const assignmentResult = await pool.query(
    `
      SELECT "AssignmentID", "OrderID", "OfferID", "DriverID", "AgreedPrice", "Status",
             "PickupTime", "DeliveryTime", "CurrentLatitude", "CurrentLongitude", "CreatedDate"
      FROM "OrderAssignments"
      WHERE "OfferID" = $1
    `,
    [offerId],
  );

  const assignmentRow = assignmentResult.rows[0];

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

  const pool = getDb().postgres.getPool();
  try {
    const result = await pool.query<{ OfferID: number }>(
      `
        INSERT INTO "Offers" ("OrderID", "DriverID", "ProposedPrice", "DeliveryNotes", "Status")
        VALUES ($1, $2, $3, $4, 'pending')
        RETURNING "OfferID"
      `,
      [orderId, driverId, input.proposedPrice, input.deliveryNotes ?? null],
    );

    const offerId = Number(result.rows[0].OfferID);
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
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code: string }).code === "23505"
  );
}

export async function acceptOffer(
  merchantId: number,
  orderId: number,
  offerId: number,
): Promise<{ order: OrderRecord; assignment: AssignmentRecord; offer: OfferRecord }> {
  const assignment = await getDb().postgres.withTransaction(async (client) => {
    const orderResult = await client.query<{
      OrderID: number;
      Status: string;
      MerchantID: number;
    }>(
      `
        SELECT "OrderID", "Status", "MerchantID" FROM "Orders"
        WHERE "OrderID" = $1 AND "MerchantID" = $2
      `,
      [orderId, merchantId],
    );

    const orderRow = orderResult.rows[0];
    if (!orderRow) {
      throw new OfferError("NOT_FOUND", "Order not found.");
    }
    if (orderRow.Status !== "pending") {
      throw new OfferError("INVALID_STATE", "Only pending orders can accept bids.");
    }

    const offerResult = await client.query<{
      OfferID: number;
      OrderID: number;
      DriverID: number;
      ProposedPrice: string | number;
      Status: string;
    }>(
      `
        SELECT "OfferID", "OrderID", "DriverID", "ProposedPrice", "Status"
        FROM "Offers"
        WHERE "OfferID" = $1 AND "OrderID" = $2
      `,
      [offerId, orderId],
    );

    const offerRow = offerResult.rows[0];
    if (!offerRow) {
      throw new OfferError("NOT_FOUND", "Bid not found.");
    }
    if (offerRow.Status !== "pending") {
      throw new OfferError("INVALID_STATE", "Only pending bids can be accepted.");
    }

    await client.query(
      `
        UPDATE "Offers" SET "Status" = 'accepted', "UpdatedDate" = NOW()
        WHERE "OfferID" = $1
      `,
      [offerId],
    );
    await client.query(
      `
        UPDATE "Offers" SET "Status" = 'rejected', "UpdatedDate" = NOW()
        WHERE "OrderID" = $1 AND "OfferID" <> $2 AND "Status" = 'pending'
      `,
      [orderId, offerId],
    );

    const assignmentInsert = await client.query(
      `
        INSERT INTO "OrderAssignments" ("OrderID", "OfferID", "DriverID", "AgreedPrice", "Status")
        VALUES ($1, $2, $3, $4, 'assigned')
        RETURNING "AssignmentID", "OrderID", "OfferID", "DriverID",
                  "AgreedPrice", "Status", "PickupTime", "DeliveryTime",
                  "CurrentLatitude", "CurrentLongitude", "CreatedDate"
      `,
      [orderId, offerId, offerRow.DriverID, offerRow.ProposedPrice],
    );

    await updateOrderStatus(client, orderId, "accepted");
    await insertOrderStatusHistory(client, {
      orderId,
      previousStatus: "pending",
      newStatus: "accepted",
      changedBy: merchantId,
      notes: `Bid ${offerId} accepted`,
    });

    return mapAssignmentRow(
      assignmentInsert.rows[0] as Record<string, unknown>,
    );
  });

  const order = await findOrderById(orderId);
  const offer = await findOfferForMerchant(offerId, merchantId);

  if (!order || !offer) throw new Error("Failed to load accepted bid result");

  return { order, assignment, offer };
}
