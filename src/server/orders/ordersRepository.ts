import "server-only";
import sql from "mssql";
import { getDb } from "@/lib/db";
import type { CreateOrderInput } from "@/server/orders/schemas";
import type {
  DbOrderStatus,
  MerchantOrderStats,
  OrderRecord,
} from "@/server/orders/types";
import {
  buildPaginationMeta,
  paginationOffset,
  type PaginationMeta,
} from "@/server/http/pagination";

function toIso(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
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
    orderDescription: row.OrderDescription ? String(row.OrderDescription) : null,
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
    status: String(row.Status) as DbOrderStatus,
    bidCount: Number(row.BidCount ?? 0),
    createdAt: toIso(row.CreatedDate as Date | string),
    updatedAt: toIso(row.UpdatedDate as Date | string),
  };
}

const orderSelect = `
  o.OrderID, o.MerchantID, o.PickupLatitude, o.PickupLongitude,
  o.DeliveryLatitude, o.DeliveryLongitude, o.PickupAddress, o.DeliveryAddress,
  o.SystemFairPrice, o.MerchantOfferedPrice, o.OrderDescription, o.SpecialInstructions,
  o.EstimatedDistance, o.EstimatedDuration, o.Status, o.CreatedDate, o.UpdatedDate,
  (SELECT COUNT(*) FROM dbo.Offers f WHERE f.OrderID = o.OrderID) AS BidCount
`;

export async function getMerchantOrderStats(
  merchantId: number,
): Promise<MerchantOrderStats> {
  const pool = await getDb().sqlServer.getPool();
  const result = await pool
    .request()
    .input("merchantId", sql.Int, merchantId)
    .query(`
      SELECT
        COUNT(*) AS Total,
        SUM(CASE WHEN Status IN ('pending', 'accepted') THEN 1 ELSE 0 END) AS PendingArrival,
        SUM(CASE WHEN Status = 'in_progress' THEN 1 ELSE 0 END) AS InTransit
      FROM dbo.Orders
      WHERE MerchantID = @merchantId
    `);

  const row = result.recordset[0] as {
    Total: number;
    PendingArrival: number;
    InTransit: number;
  };

  return {
    total: Number(row.Total ?? 0),
    pendingArrival: Number(row.PendingArrival ?? 0),
    inTransit: Number(row.InTransit ?? 0),
  };
}

export async function listMerchantOrders(
  merchantId: number,
  options: { status?: DbOrderStatus; page: number; pageSize: number },
): Promise<{ data: OrderRecord[]; meta: PaginationMeta }> {
  const pool = await getDb().sqlServer.getPool();
  const { offset, limit } = paginationOffset(options.page, options.pageSize);

  const countRequest = pool
    .request()
    .input("merchantId", sql.Int, merchantId);

  let countSql = `SELECT COUNT(*) AS Total FROM dbo.Orders WHERE MerchantID = @merchantId`;
  if (options.status) {
    countRequest.input("status", sql.NVarChar(20), options.status);
    countSql += ` AND Status = @status`;
  }

  const countResult = await countRequest.query(countSql);
  const total = Number(countResult.recordset[0]?.Total ?? 0);

  const listRequest = pool
    .request()
    .input("merchantId", sql.Int, merchantId)
    .input("offset", sql.Int, offset)
    .input("limit", sql.Int, limit);

  let listSql = `
    SELECT ${orderSelect}
    FROM dbo.Orders o
    WHERE o.MerchantID = @merchantId
  `;
  if (options.status) {
    listRequest.input("status", sql.NVarChar(20), options.status);
    listSql += ` AND o.Status = @status`;
  }
  listSql += `
    ORDER BY o.CreatedDate DESC
    OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
  `;

  const listResult = await listRequest.query(listSql);
  const data = listResult.recordset.map((row) =>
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
  const pool = await getDb().sqlServer.getPool();
  const systemFairPrice = input.merchantOfferedPrice;

  const result = await pool
    .request()
    .input("merchantId", sql.Int, merchantId)
    .input("pickupLatitude", sql.Decimal(10, 8), input.pickupLatitude)
    .input("pickupLongitude", sql.Decimal(11, 8), input.pickupLongitude)
    .input("deliveryLatitude", sql.Decimal(10, 8), input.deliveryLatitude)
    .input("deliveryLongitude", sql.Decimal(11, 8), input.deliveryLongitude)
    .input("pickupAddress", sql.NVarChar(255), input.pickupAddress ?? null)
    .input("deliveryAddress", sql.NVarChar(255), input.deliveryAddress ?? null)
    .input("systemFairPrice", sql.Decimal(10, 2), systemFairPrice)
    .input("merchantOfferedPrice", sql.Decimal(10, 2), input.merchantOfferedPrice)
    .input("orderDescription", sql.NVarChar(500), input.orderDescription ?? null)
    .input(
      "specialInstructions",
      sql.NVarChar(500),
      input.specialInstructions ?? null,
    )
    .input("estimatedDistance", sql.Decimal(8, 2), input.estimatedDistance ?? null)
    .input("estimatedDuration", sql.Int, input.estimatedDuration ?? null)
    .query(`
      INSERT INTO dbo.Orders (
        MerchantID, PickupLatitude, PickupLongitude, DeliveryLatitude, DeliveryLongitude,
        PickupAddress, DeliveryAddress, SystemFairPrice, MerchantOfferedPrice,
        OrderDescription, SpecialInstructions, EstimatedDistance, EstimatedDuration, Status
      )
      OUTPUT INSERTED.OrderID
      VALUES (
        @merchantId, @pickupLatitude, @pickupLongitude, @deliveryLatitude, @deliveryLongitude,
        @pickupAddress, @deliveryAddress, @systemFairPrice, @merchantOfferedPrice,
        @orderDescription, @specialInstructions, @estimatedDistance, @estimatedDuration, 'pending'
      )
    `);

  const orderId = Number(result.recordset[0].OrderID);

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

export async function findOrderById(orderId: number): Promise<OrderRecord | null> {
  const pool = await getDb().sqlServer.getPool();
  const result = await pool
    .request()
    .input("orderId", sql.Int, orderId)
    .query(`SELECT ${orderSelect} FROM dbo.Orders o WHERE o.OrderID = @orderId`);

  const row = result.recordset[0];
  return row ? mapOrderRow(row as Record<string, unknown>) : null;
}

export async function findMerchantOrder(
  orderId: number,
  merchantId: number,
): Promise<OrderRecord | null> {
  const pool = await getDb().sqlServer.getPool();
  const result = await pool
    .request()
    .input("orderId", sql.Int, orderId)
    .input("merchantId", sql.Int, merchantId)
    .query(`
      SELECT ${orderSelect}
      FROM dbo.Orders o
      WHERE o.OrderID = @orderId AND o.MerchantID = @merchantId
    `);

  const row = result.recordset[0];
  return row ? mapOrderRow(row as Record<string, unknown>) : null;
}

export async function listPendingOrdersForDrivers(
  driverId: number,
  options: { page: number; pageSize: number },
): Promise<{ data: (OrderRecord & { hasMyBid: boolean })[]; meta: PaginationMeta }> {
  const pool = await getDb().sqlServer.getPool();
  const { offset, limit } = paginationOffset(options.page, options.pageSize);

  const countResult = await pool.request().query(`
    SELECT COUNT(*) AS Total FROM dbo.Orders WHERE Status = 'pending'
  `);
  const total = Number(countResult.recordset[0]?.Total ?? 0);

  const listResult = await pool
    .request()
    .input("driverId", sql.Int, driverId)
    .input("offset", sql.Int, offset)
    .input("limit", sql.Int, limit)
    .query(`
      SELECT ${orderSelect},
        CASE WHEN EXISTS (
          SELECT 1 FROM dbo.Offers f
          WHERE f.OrderID = o.OrderID AND f.DriverID = @driverId
        ) THEN 1 ELSE 0 END AS HasMyBid
      FROM dbo.Orders o
      WHERE o.Status = 'pending'
      ORDER BY o.CreatedDate DESC
      OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
    `);

  const data = listResult.recordset.map((row) => {
    const order = mapOrderRow(row as Record<string, unknown>);
    return {
      ...order,
      hasMyBid: Boolean((row as { HasMyBid: number }).HasMyBid),
    };
  });

  return {
    data,
    meta: buildPaginationMeta(options.page, options.pageSize, total),
  };
}

function resolveRequest(source: sql.ConnectionPool | sql.Transaction): sql.Request {
  if (source instanceof sql.Transaction) {
    return new sql.Request(source);
  }
  return new sql.Request(source);
}

export async function updateOrderStatus(
  source: sql.ConnectionPool | sql.Transaction,
  orderId: number,
  status: DbOrderStatus,
): Promise<void> {
  await resolveRequest(source)
    .input("orderId", sql.Int, orderId)
    .input("status", sql.NVarChar(20), status)
    .query(`
      UPDATE dbo.Orders
      SET Status = @status, UpdatedDate = GETUTCDATE()
      WHERE OrderID = @orderId
    `);
}

export async function insertOrderStatusHistory(
  source: sql.ConnectionPool | sql.Transaction,
  input: {
    orderId: number;
    previousStatus: DbOrderStatus | null;
    newStatus: DbOrderStatus;
    changedBy: number | null;
    notes?: string;
  },
): Promise<void> {
  await resolveRequest(source)
    .input("orderId", sql.Int, input.orderId)
    .input("previousStatus", sql.NVarChar(20), input.previousStatus)
    .input("newStatus", sql.NVarChar(20), input.newStatus)
    .input("changedBy", sql.Int, input.changedBy)
    .input("notes", sql.NVarChar(500), input.notes ?? null)
    .query(`
      INSERT INTO dbo.OrderStatusHistory (OrderID, PreviousStatus, NewStatus, ChangedBy, Notes)
      VALUES (@orderId, @previousStatus, @newStatus, @changedBy, @notes)
    `);
}
