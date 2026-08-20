import "server-only";
import { getDb } from "@/lib/db";
import type { PoolClient } from "pg";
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
import type { CounterOfferInput, PlaceBidInput } from "@/server/orders/schemas";
import type {
  AssignmentRecord,
  DbAssignmentStatus,
  DbOfferCloseReason,
  DbOfferLastActionBy,
  DbOfferStatus,
  DbOrderStatus,
  DriverBidDetail,
  OfferRecord,
  OrderRecord,
} from "@/server/orders/types";

function toIso(value: Date | string): string {
  return value instanceof Date
    ? value.toISOString()
    : new Date(value).toISOString();
}

function mapOfferRow(row: Record<string, unknown>): OfferRecord {
  return {
    offerId: Number(row.OfferID),
    orderId: Number(row.OrderID),
    driverId: Number(row.DriverID),
    driverName: String(row.DriverName ?? ""),
    proposedPrice: Number(row.ProposedPrice),
    merchantCounterPrice:
      row.MerchantCounterPrice === null ||
      row.MerchantCounterPrice === undefined
        ? null
        : Number(row.MerchantCounterPrice),
    status: String(row.Status) as DbOfferStatus,
    lastActionBy: row.LastActionBy
      ? (String(row.LastActionBy) as DbOfferLastActionBy)
      : null,
    closeReason: row.CloseReason
      ? (String(row.CloseReason) as DbOfferCloseReason)
      : null,
    deliveryNotes: row.DeliveryNotes ? String(row.DeliveryNotes) : null,
    createdAt: toIso(row.CreatedDate as Date | string),
    merchantOfferedPrice:
      row.MerchantOfferedPrice !== undefined &&
      row.MerchantOfferedPrice !== null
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
    assignCount: Number(row.AssignCount ?? 1),
    createdAt: toIso(row.CreatedDate as Date | string),
  };
}

const offerSelect = `
  f."OfferID", f."OrderID", f."DriverID", f."ProposedPrice", f."MerchantCounterPrice",
  f."Status", f."LastActionBy", f."CloseReason", f."DeliveryNotes", f."CreatedDate",
  u."FullName" AS "DriverName"
`;

export class OfferError extends Error {
  constructor(
    public readonly code:
      | "NOT_FOUND"
      | "INVALID_STATE"
      | "CONFLICT"
      | "FORBIDDEN",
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
        SELECT 1 FROM "Orders" o
        WHERE o."OrderID" = f."OrderID" AND o."MerchantID" = $1
      )
      AND f."Status" IN ('pending', 'countered', 'accepted')
    `;

  if (options.orderId !== undefined) {
    countParams.push(options.orderId);
    countSql += ` AND f."OrderID" = $2`;
  }

  const countResult = await pool.query(countSql, countParams);
  const total = Number(countResult.rows[0]?.Total ?? 0);

  const listParams: unknown[] = [merchantId];
  let listSql = `
      SELECT ${offerSelect}
      FROM "Offers" f
      INNER JOIN "Users" u ON u."UserID" = f."DriverID"
      WHERE EXISTS (
        SELECT 1 FROM "Orders" o
        WHERE o."OrderID" = f."OrderID" AND o."MerchantID" = $1
      )
      AND f."Status" IN ('pending', 'countered', 'accepted')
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
  options: { status?: DbOfferStatus; page: number; pageSize: number },
): Promise<{ data: OfferRecord[]; meta: PaginationMeta }> {
  const pool = getDb().postgres.getPool();
  const { offset, limit } = paginationOffset(options.page, options.pageSize);

  const countParams: unknown[] = [driverId];
  let countSql = `SELECT COUNT(*)::int AS "Total" FROM "Offers" WHERE "DriverID" = $1`;
  if (options.status) {
    countParams.push(options.status);
    countSql += ` AND "Status" = $2`;
  }

  const countResult = await pool.query(countSql, countParams);
  const total = Number(countResult.rows[0]?.Total ?? 0);

  const listParams: unknown[] = [driverId];
  let listSql = `
      SELECT ${offerSelect}, o."MerchantOfferedPrice"
      FROM "Offers" f
      INNER JOIN "Users" u ON u."UserID" = f."DriverID"
      INNER JOIN "Orders" o ON o."OrderID" = f."OrderID"
      WHERE f."DriverID" = $1
    `;
  if (options.status) {
    listParams.push(options.status);
    listSql += ` AND f."Status" = $${listParams.length}`;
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

export async function findOfferForMerchant(
  offerId: number,
  merchantId: number,
): Promise<OfferRecord | null> {
  const pool = getDb().postgres.getPool();
  const result = await pool.query(
    `
      SELECT ${offerSelect},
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
      SELECT ${offerSelect}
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
             "PickupTime", "DeliveryTime", "CurrentLatitude", "CurrentLongitude",
             "AssignCount", "CreatedDate"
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
  if (!order) throw new OfferError("NOT_FOUND", "Order not found.");
  if (order.status !== "pending") {
    throw new OfferError("INVALID_STATE", "Only pending orders accept bids.");
  }

  const pool = getDb().postgres.getPool();

  const existing = await pool.query<{
    OfferID: number;
    Status: string;
  }>(
    `
      SELECT "OfferID", "Status" FROM "Offers"
      WHERE "OrderID" = $1 AND "DriverID" = $2
    `,
    [orderId, driverId],
  );

  const existingRow = existing.rows[0];
  if (existingRow) {
    if (
      existingRow.Status === "blocked" ||
      existingRow.Status === "withdrawn"
    ) {
      throw new OfferError(
        "CONFLICT",
        "This negotiation channel is permanently closed.",
      );
    }
    if (existingRow.Status === "accepted" || existingRow.Status === "closed") {
      throw new OfferError("INVALID_STATE", "Cannot update this offer.");
    }
    if (
      existingRow.Status !== "countered" &&
      existingRow.Status !== "pending"
    ) {
      throw new OfferError("INVALID_STATE", "Cannot re-bid on this offer.");
    }

    await pool.query(
      `
        UPDATE "Offers"
        SET "ProposedPrice" = $1,
            "DeliveryNotes" = $2,
            "Status" = 'pending',
            "LastActionBy" = 'driver',
            "CloseReason" = NULL,
            "UpdatedDate" = NOW()
        WHERE "OfferID" = $3
      `,
      [input.proposedPrice, input.deliveryNotes ?? null, existingRow.OfferID],
    );

    const detail = await findOfferForDriver(existingRow.OfferID, driverId);
    if (!detail) throw new Error("Failed to load updated offer");
    return detail;
  }

  try {
    const result = await pool.query<{ OfferID: number }>(
      `
        INSERT INTO "Offers" (
          "OrderID", "DriverID", "ProposedPrice", "DeliveryNotes", "Status", "LastActionBy"
        )
        VALUES ($1, $2, $3, $4, 'pending', 'driver')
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
      throw new OfferError(
        "CONFLICT",
        "You already placed a bid on this order.",
      );
    }
    throw err;
  }
}

export async function counterOffer(
  merchantId: number,
  offerId: number,
  input: CounterOfferInput,
): Promise<OfferRecord> {
  const offer = await findOfferForMerchant(offerId, merchantId);
  if (!offer) throw new OfferError("NOT_FOUND", "Bid not found.");
  if (offer.orderStatus !== "pending") {
    throw new OfferError("INVALID_STATE", "Order is not open for negotiation.");
  }
  if (offer.status !== "pending") {
    throw new OfferError(
      "INVALID_STATE",
      "Only pending bids can be countered.",
    );
  }

  const pool = getDb().postgres.getPool();
  await pool.query(
    `
      UPDATE "Offers"
      SET "MerchantCounterPrice" = $1,
          "Status" = 'countered',
          "LastActionBy" = 'merchant',
          "UpdatedDate" = NOW()
      WHERE "OfferID" = $2
    `,
    [input.merchantCounterPrice, offerId],
  );

  const updated = await findOfferForMerchant(offerId, merchantId);
  if (!updated) throw new Error("Failed to load countered offer");
  return updated;
}

export async function blockOffer(
  merchantId: number,
  offerId: number,
): Promise<OfferRecord> {
  const offer = await findOfferForMerchant(offerId, merchantId);
  if (!offer) throw new OfferError("NOT_FOUND", "Bid not found.");
  if (offer.orderStatus !== "pending") {
    throw new OfferError("INVALID_STATE", "Order is not open for negotiation.");
  }
  if (offer.status !== "pending" && offer.status !== "countered") {
    throw new OfferError("INVALID_STATE", "Only open bids can be blocked.");
  }

  const pool = getDb().postgres.getPool();
  await pool.query(
    `
      UPDATE "Offers"
      SET "Status" = 'blocked',
          "LastActionBy" = 'merchant',
          "UpdatedDate" = NOW()
      WHERE "OfferID" = $1
    `,
    [offerId],
  );

  const updated = await findOfferForMerchant(offerId, merchantId);
  if (!updated) throw new Error("Failed to load blocked offer");
  return updated;
}

export async function withdrawOffer(
  driverId: number,
  offerId: number,
): Promise<OfferRecord> {
  const detail = await findOfferForDriver(offerId, driverId);
  if (!detail) throw new OfferError("NOT_FOUND", "Bid not found.");
  if (detail.order.status !== "pending") {
    throw new OfferError("INVALID_STATE", "Order is not open for negotiation.");
  }
  if (detail.status !== "pending" && detail.status !== "countered") {
    throw new OfferError("INVALID_STATE", "Only open bids can be withdrawn.");
  }

  const pool = getDb().postgres.getPool();
  await pool.query(
    `
      UPDATE "Offers"
      SET "Status" = 'withdrawn',
          "LastActionBy" = 'driver',
          "UpdatedDate" = NOW()
      WHERE "OfferID" = $1
    `,
    [offerId],
  );

  const updated = await findOfferForDriver(offerId, driverId);
  if (!updated) throw new Error("Failed to load withdrawn offer");
  return updated;
}

async function upsertAssignmentOnAccept(
  client: PoolClient,
  input: {
    orderId: number;
    offerId: number;
    driverId: number;
    agreedPrice: number;
  },
): Promise<AssignmentRecord> {
  const existing = await client.query(
    `
      SELECT "AssignmentID", "OrderID", "OfferID", "DriverID", "AgreedPrice", "Status",
             "PickupTime", "DeliveryTime", "CurrentLatitude", "CurrentLongitude",
             "AssignCount", "CreatedDate"
      FROM "OrderAssignments"
      WHERE "OrderID" = $1
    `,
    [input.orderId],
  );

  const row = existing.rows[0] as Record<string, unknown> | undefined;
  if (!row) {
    const inserted = await client.query(
      `
        INSERT INTO "OrderAssignments" (
          "OrderID", "OfferID", "DriverID", "AgreedPrice", "Status", "AssignCount"
        )
        VALUES ($1, $2, $3, $4, 'assigned', 1)
        RETURNING "AssignmentID", "OrderID", "OfferID", "DriverID",
                  "AgreedPrice", "Status", "PickupTime", "DeliveryTime",
                  "CurrentLatitude", "CurrentLongitude", "AssignCount", "CreatedDate"
      `,
      [input.orderId, input.offerId, input.driverId, input.agreedPrice],
    );
    return mapAssignmentRow(inserted.rows[0] as Record<string, unknown>);
  }

  const current = mapAssignmentRow(row);
  if (
    current.status !== "merchant_cancel" &&
    current.status !== "driver_cancel"
  ) {
    throw new OfferError(
      "INVALID_STATE",
      "Order already has an active assignment.",
    );
  }
  if (current.driverId === input.driverId) {
    throw new OfferError(
      "INVALID_STATE",
      "Cannot reassign to the same driver after cancel.",
    );
  }

  const updated = await client.query(
    `
      UPDATE "OrderAssignments"
      SET "OfferID" = $1,
          "DriverID" = $2,
          "AgreedPrice" = $3,
          "Status" = 'assigned',
          "AssignCount" = "AssignCount" + 1,
          "PickupTime" = NULL,
          "DeliveryTime" = NULL,
          "CurrentLatitude" = NULL,
          "CurrentLongitude" = NULL,
          "UpdatedDate" = NOW()
      WHERE "OrderID" = $4
      RETURNING "AssignmentID", "OrderID", "OfferID", "DriverID",
                "AgreedPrice", "Status", "PickupTime", "DeliveryTime",
                "CurrentLatitude", "CurrentLongitude", "AssignCount", "CreatedDate"
    `,
    [input.offerId, input.driverId, input.agreedPrice, input.orderId],
  );

  return mapAssignmentRow(updated.rows[0] as Record<string, unknown>);
}

export async function acceptOffer(
  merchantId: number,
  orderId: number,
  offerId: number,
): Promise<{
  order: OrderRecord;
  assignment: AssignmentRecord;
  offer: OfferRecord;
}> {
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
    if (!orderRow) throw new OfferError("NOT_FOUND", "Order not found.");
    if (orderRow.Status === "early_canceled") {
      throw new OfferError("INVALID_STATE", "Order was early-canceled.");
    }
    if (orderRow.Status !== "pending") {
      throw new OfferError(
        "INVALID_STATE",
        "Only pending orders can accept bids.",
      );
    }

    const offerResult = await client.query<{
      OfferID: number;
      OrderID: number;
      DriverID: number;
      ProposedPrice: string | number;
      MerchantCounterPrice: string | number | null;
      Status: string;
    }>(
      `
        SELECT "OfferID", "OrderID", "DriverID", "ProposedPrice",
               "MerchantCounterPrice", "Status"
        FROM "Offers"
        WHERE "OfferID" = $1 AND "OrderID" = $2
      `,
      [offerId, orderId],
    );

    const offerRow = offerResult.rows[0];
    if (!offerRow) throw new OfferError("NOT_FOUND", "Bid not found.");
    if (offerRow.Status !== "pending" && offerRow.Status !== "countered") {
      throw new OfferError("INVALID_STATE", "Only open bids can be accepted.");
    }

    const agreedPrice =
      offerRow.Status === "countered" && offerRow.MerchantCounterPrice != null
        ? Number(offerRow.MerchantCounterPrice)
        : Number(offerRow.ProposedPrice);

    await client.query(
      `
        UPDATE "Offers"
        SET "Status" = 'accepted', "UpdatedDate" = NOW(), "LastActionBy" = 'merchant'
        WHERE "OfferID" = $1
      `,
      [offerId],
    );

    await client.query(
      `
        UPDATE "Offers"
        SET "Status" = 'closed',
            "CloseReason" = 'another_offer_accepted',
            "UpdatedDate" = NOW()
        WHERE "OrderID" = $1
          AND "OfferID" <> $2
          AND "Status" IN ('pending', 'countered')
      `,
      [orderId, offerId],
    );

    const createdAssignment = await upsertAssignmentOnAccept(client, {
      orderId,
      offerId,
      driverId: offerRow.DriverID,
      agreedPrice,
    });

    await updateOrderStatus(client, orderId, "assigned");
    await insertOrderStatusHistory(client, {
      orderId,
      previousStatus: "pending",
      newStatus: "assigned",
      changedBy: merchantId,
      notes: `Bid ${offerId} accepted`,
    });

    return createdAssignment;
  });

  const order = await findOrderById(orderId);
  const offer = await findOfferForMerchant(offerId, merchantId);
  if (!order || !offer) throw new Error("Failed to load accepted bid result");

  return { order, assignment, offer };
}
