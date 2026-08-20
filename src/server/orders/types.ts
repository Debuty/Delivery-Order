export type DbOrderStatus =
  | "pending"
  | "assigned"
  | "picked_up"
  | "in_transit"
  | "delivered"
  | "early_canceled";

export type DbAssignmentStatus =
  | "assigned"
  | "picked_up"
  | "in_transit"
  | "delivered"
  | "merchant_cancel"
  | "driver_cancel";

export type DbOfferStatus =
  | "pending"
  | "countered"
  | "accepted"
  | "blocked"
  | "withdrawn"
  | "closed";

export type DbOfferLastActionBy = "driver" | "merchant";

export type DbOfferCloseReason =
  | "another_offer_accepted"
  | "order_early_canceled";

export type OrderRecord = {
  orderId: number;
  merchantId: number;
  pickupLatitude: number;
  pickupLongitude: number;
  deliveryLatitude: number;
  deliveryLongitude: number;
  pickupAddress: string | null;
  deliveryAddress: string | null;
  systemFairPrice: number;
  merchantOfferedPrice: number;
  orderDescription: string | null;
  specialInstructions: string | null;
  estimatedDistance: number | null;
  estimatedDuration: number | null;
  requestedPickupTime: string | null;
  status: DbOrderStatus;
  bidCount: number;
  createdAt: string;
  updatedAt: string;
};

export type MerchantOrderDetail = {
  order: OrderRecord;
  assignmentId: number | null;
};

export type MerchantOrderStats = {
  total: number;
  pendingArrival: number;
  inTransit: number;
  /** delivered / (delivered + early_canceled), or 0 when none decided yet */
  deliverySuccess: number;
};

export type OfferRecord = {
  offerId: number;
  orderId: number;
  driverId: number;
  driverName: string;
  proposedPrice: number;
  merchantCounterPrice: number | null;
  status: DbOfferStatus;
  lastActionBy: DbOfferLastActionBy | null;
  closeReason: DbOfferCloseReason | null;
  deliveryNotes: string | null;
  createdAt: string;
  merchantOfferedPrice?: number;
  orderStatus?: DbOrderStatus;
};

export type AssignmentRecord = {
  assignmentId: number;
  orderId: number;
  offerId: number;
  driverId: number;
  agreedPrice: number;
  status: DbAssignmentStatus;
  pickupTime: string | null;
  deliveryTime: string | null;
  currentLatitude: number | null;
  currentLongitude: number | null;
  assignCount: number;
  createdAt: string;
};

export type DriverBidDetail = OfferRecord & {
  order: OrderRecord;
  assignment: AssignmentRecord | null;
};
