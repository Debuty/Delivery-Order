import "server-only";
import { getDb } from "@/lib/db";
import type { DbQueryable } from "@/server/db/postgresPool";
import type { CreateOrderInput } from "@/server/orders/schemas";
import type {
  DbOrderStatus,
  MerchantOrderDetail,
  MerchantOrderStats,
  OrderRecord,
} from "@/server/orders/types";
import {
  buildPaginationMeta,
  paginationOffset,
  type PaginationMeta,
} from "@/server/http/pagination";

function toIso(value: Date | string | null | undefined): string | null {
  if (value === null || value === undefined) return null;
  return value instanceof Date
    ? value.toISOString()
    : new Date(value).toISOString();
}

function mapOrderRow(row: Record<string, unknown>): OrderRecord {
  return {
    orderId: Number(row.OrderID),
    merchantId: Number(row.MerchantID),
    pickupLatitude: Number(row.PickupLatitude),
    pickupLongitude: Number(row.PickupLongitude),
    deliveryLatitude: Number(row.DeliveryLatitude),
    deliveryLongitude: Number(row.DeliveryLongitude),
    pickupAddress: row.PickupAddress ? String(row.PickupAddress) : null,
    deliveryAddress: row.DeliveryAddress ? String(row.DeliveryAddress) : null,
    systemFairPrice: Number(row.SystemFairPrice),
    merchantOfferedPrice: Number(row.MerchantOfferedPrice),
    orderDescription: row.OrderDescription
      ? String(row.OrderDescription)
      : null,
    specialInstructions: row.SpecialInstructions
      ? String(row.SpecialInstructions)
      : null,
    estimatedDistance:
      row.EstimatedDistance === null || row.EstimatedDistance === undefined
        ? null
        : Number(row.EstimatedDistance),
    estimatedDuration:
      row.EstimatedDuration === null || row.EstimatedDuration === undefined
        ? null
        : Number(row.EstimatedDuration),
    requestedPickupTime: toIso(
      row.RequestedPickupTime as Date | string | null | undefined,
    ),
    status: String(row.Status) as DbOrderStatus,
    bidCount: Number(row.BidCount ?? 0),
    createdAt:
      toIso(row.CreatedDate as Date | string) ?? new Date().toISOString(),
    updatedAt:
      toIso(row.UpdatedDate as Date | string) ?? new Date().toISOString(),
  };
}

const orderSelect = `
  o."OrderID", o."MerchantID", o."PickupLatitude", o."PickupLongitude",
  o."DeliveryLatitude", o."DeliveryLongitude", o."PickupAddress", o."DeliveryAddress",
  o."SystemFairPrice", o."MerchantOfferedPrice", o."OrderDescription", o."SpecialInstructions",
  o."EstimatedDistance", o."EstimatedDuration", o."RequestedPickupTime",
  o."Status", o."CreatedDate", o."UpdatedDate",
  (SELECT COUNT(*) FROM "Offers" f WHERE f."OrderID" = o."OrderID") AS "BidCount"
`;

export class OrderError extends Error {
  constructor(
    public readonly code: "NOT_FOUND" | "INVALID_STATE" | "FORBIDDEN",
    message: string,
  ) {
    super(message);
    this.name = "OrderError";
  }
}

export async function getMerchantOrderStats(
  merchantId: number,
): Promise<MerchantOrderStats> {
  const pool = getDb().postgres.getPool();
  const result = await pool.query(
    `
      SELECT
        COUNT(*)::int AS "Total",
        COALESCE(SUM(CASE WHEN "Status" IN ('pending', 'assigned') THEN 1 ELSE 0 END), 0)::int AS "PendingArrival",
        COALESCE(SUM(CASE WHEN "Status" IN ('picked_up', 'in_transit') THEN 1 ELSE 0 END), 0)::int AS "InTransit",
        COALESCE(SUM(CASE WHEN "Status" = 'delivered' THEN 1 ELSE 0 END), 0)::int AS "Delivered",
        COALESCE(SUM(CASE WHEN "Status" = 'early_canceled' THEN 1 ELSE 0 END), 0)::int AS "EarlyCanceled"
      FROM "Orders"
      WHERE "MerchantID" = $1
    `,
    [merchantId],
  );

  const row = result.rows[0] as {
    Total: number;
    PendingArrival: number;
    InTransit: number;
    Delivered: number;
    EarlyCanceled: number;
  };

  const delivered = Number(row.Delivered ?? 0);
  const earlyCanceled = Number(row.EarlyCanceled ?? 0);
  const decided = delivered + earlyCanceled;
  const deliverySuccess =
    decided === 0 ? 0 : Number(((delivered / decided) * 100).toFixed(1));

  return {
    total: Number(row.Total ?? 0),
    pendingArrival: Number(row.PendingArrival ?? 0),
    inTransit: Number(row.InTransit ?? 0),
    deliverySuccess,
  };
}

export async function listMerchantOrders(
  merchantId: number,
  options: { status?: DbOrderStatus; page: number; pageSize: number },
): Promise<{ data: OrderRecord[]; meta: PaginationMeta }> {
  const pool = getDb().postgres.getPool();
  const { offset, limit } = paginationOffset(options.page, options.pageSize);

  const countParams: unknown[] = [merchantId];
  let countSql = `SELECT COUNT(*)::int AS "Total" FROM "Orders" WHERE "MerchantID" = $1`;
  if (options.status) {
    countParams.push(options.status);
    countSql += ` AND "Status" = $2`;
  }

  const countResult = await pool.query(countSql, countParams);
  const total = Number(countResult.rows[0]?.Total ?? 0);

  const listParams: unknown[] = [merchantId];
  let listSql = `
    SELECT ${orderSelect}
    FROM "Orders" o
    WHERE o."MerchantID" = $1
  `;
  if (options.status) {
    listParams.push(options.status);
    listSql += ` AND o."Status" = $${listParams.length}`;
  }
  listParams.push(offset, limit);
  listSql += `
    ORDER BY o."CreatedDate" DESC
    OFFSET $${listParams.length - 1} LIMIT $${listParams.length}
  `;

  const listResult = await pool.query(listSql, listParams);
  const data = listResult.rows.map((row) =>
    mapOrderRow(row as Record<string, unknown>),
  );

  return {
    data,
    meta: buildPaginationMeta(options.page, options.pageSize, total),
  };
}

export async function createOrder(
  merchantId: number,
  input: CreateOrderInput,
): Promise<OrderRecord> {
  const pool = getDb().postgres.getPool();
  const systemFairPrice = input.merchantOfferedPrice;

  const result = await pool.query<{ OrderID: number }>(
    `
      INSERT INTO "Orders" (
        "MerchantID", "PickupLatitude", "PickupLongitude", "DeliveryLatitude", "DeliveryLongitude",
        "PickupAddress", "DeliveryAddress", "SystemFairPrice", "MerchantOfferedPrice",
        "OrderDescription", "SpecialInstructions", "EstimatedDistance", "EstimatedDuration",
        "RequestedPickupTime", "Status"
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, 'pending')
      RETURNING "OrderID"
    `,
    [
      merchantId,
      input.pickupLatitude,
      input.pickupLongitude,
      input.deliveryLatitude,
      input.deliveryLongitude,
      input.pickupAddress ?? null,
      input.deliveryAddress ?? null,
      systemFairPrice,
      input.merchantOfferedPrice,
      input.orderDescription ?? null,
      input.specialInstructions ?? null,
      input.estimatedDistance ?? null,
      input.estimatedDuration ?? null,
      input.requestedPickupTime ?? null,
    ],
  );

  const orderId = Number(result.rows[0].OrderID);

  await insertOrderStatusHistory(pool, {
    orderId,
    previousStatus: null,
    newStatus: "pending",
    changedBy: merchantId,
    notes: "Order created",
  });

  const order = await findOrderById(orderId);
  if (!order) throw new Error("Failed to load created order");
  return order;
}

export async function findOrderById(
  orderId: number,
): Promise<OrderRecord | null> {
  const pool = getDb().postgres.getPool();
  const result = await pool.query(
    `SELECT ${orderSelect} FROM "Orders" o WHERE o."OrderID" = $1`,
    [orderId],
  );

  const row = result.rows[0];
  return row ? mapOrderRow(row as Record<string, unknown>) : null;
}

export async function findMerchantOrderDetail(
  orderId: number,
  merchantId: number,
): Promise<MerchantOrderDetail> {
  const pool = getDb().postgres.getPool();
  const result = await pool.query(
    `
      SELECT ${orderSelect},
        CASE
          WHEN o."Status" IN ('assigned', 'picked_up', 'in_transit', 'delivered')
            AND a."Status" IN ('assigned', 'picked_up', 'in_transit', 'delivered')
          THEN a."AssignmentID"
          ELSE NULL
        END AS "ActiveAssignmentID"
      FROM "Orders" o
      LEFT JOIN "OrderAssignments" a ON a."OrderID" = o."OrderID"
      WHERE o."OrderID" = $1 AND o."MerchantID" = $2
    `,
    [orderId, merchantId],
  );

  const row = result.rows[0] as Record<string, unknown> | undefined;
  if (!row) throw new OrderError("NOT_FOUND", "Order not found.");

  const activeAssignmentId = row.ActiveAssignmentID;
  return {
    order: mapOrderRow(row),
    assignmentId:
      activeAssignmentId === null || activeAssignmentId === undefined
        ? null
        : Number(activeAssignmentId),
  };
}

export async function findMerchantOrder(
  orderId: number,
  merchantId: number,
): Promise<OrderRecord | null> {
  const pool = getDb().postgres.getPool();
  const result = await pool.query(
    `
      SELECT ${orderSelect}
      FROM "Orders" o
      WHERE o."OrderID" = $1 AND o."MerchantID" = $2
    `,
    [orderId, merchantId],
  );

  const row = result.rows[0];
  return row ? mapOrderRow(row as Record<string, unknown>) : null;
}

export async function listPendingOrdersForDrivers(
  driverId: number,
  options: { page: number; pageSize: number },
): Promise<{ data: OrderRecord[]; meta: PaginationMeta }> {
  const pool = getDb().postgres.getPool();
  const { offset, limit } = paginationOffset(options.page, options.pageSize);

  const countResult = await pool.query(
    `
      SELECT COUNT(*)::int AS "Total"
      FROM "Orders" o
      WHERE o."Status" = 'pending'
        AND NOT EXISTS (
          SELECT 1 FROM "Offers" f
          WHERE f."OrderID" = o."OrderID" AND f."DriverID" = $1
        )
    `,
    [driverId],
  );
  const total = Number(countResult.rows[0]?.Total ?? 0);

  const listResult = await pool.query(
    `
      SELECT ${orderSelect}
      FROM "Orders" o
      WHERE o."Status" = 'pending'
        AND NOT EXISTS (
          SELECT 1 FROM "Offers" f
          WHERE f."OrderID" = o."OrderID" AND f."DriverID" = $1
        )
      ORDER BY o."CreatedDate" DESC
      OFFSET $2 LIMIT $3
    `,
    [driverId, offset, limit],
  );

  return {
    data: listResult.rows.map((row) =>
      mapOrderRow(row as Record<string, unknown>),
    ),
    meta: buildPaginationMeta(options.page, options.pageSize, total),
  };
}

export async function earlyCancelOrder(
  merchantId: number,
  orderId: number,
): Promise<OrderRecord> {
  await getDb().postgres.withTransaction(async (client) => {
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
    if (!orderRow) throw new OrderError("NOT_FOUND", "Order not found.");
    if (orderRow.Status !== "pending") {
      throw new OrderError(
        "INVALID_STATE",
        "Only pending orders can be early-canceled.",
      );
    }

    await client.query(
      `
        UPDATE "Offers"
        SET "Status" = 'closed',
            "CloseReason" = 'order_early_canceled',
            "UpdatedDate" = NOW()
        WHERE "OrderID" = $1 AND "Status" IN ('pending', 'countered')
      `,
      [orderId],
    );

    await updateOrderStatus(client, orderId, "early_canceled");
    await insertOrderStatusHistory(client, {
      orderId,
      previousStatus: "pending",
      newStatus: "early_canceled",
      changedBy: merchantId,
      notes: "Order early-canceled by merchant",
    });
  });

  const order = await findOrderById(orderId);
  if (!order) throw new Error("Failed to load canceled order");
  return order;
}

export async function updateOrderStatus(
  source: DbQueryable,
  orderId: number,
  status: DbOrderStatus,
): Promise<void> {
  await source.query(
    `
      UPDATE "Orders"
      SET "Status" = $1, "UpdatedDate" = NOW()
      WHERE "OrderID" = $2
    `,
    [status, orderId],
  );
}

export async function insertOrderStatusHistory(
  source: DbQueryable,
  input: {
    orderId: number;
    previousStatus: DbOrderStatus | null;
    newStatus: DbOrderStatus;
    changedBy: number | null;
    notes?: string;
  },
): Promise<void> {
  await source.query(
    `
      INSERT INTO "OrderStatusHistory" ("OrderID", "PreviousStatus", "NewStatus", "ChangedBy", "Notes")
      VALUES ($1, $2, $3, $4, $5)
    `,
    [
      input.orderId,
      input.previousStatus,
      input.newStatus,
      input.changedBy,
      input.notes ?? null,
    ],
  );
}
