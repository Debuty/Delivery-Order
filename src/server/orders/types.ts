export type DbOrderStatus =
  | "pending"
  | "accepted"
  | "in_progress"
  | "completed"
  | "cancelled";

export type DbAssignmentStatus =
  | "assigned"
  | "picked_up"
  | "in_transit"
  | "delivered";

export type DbOfferStatus = "pending" | "accepted" | "rejected";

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
  status: DbOrderStatus;
  bidCount: number;
  createdAt: string;
  updatedAt: string;
};

export type MerchantOrderStats = {
  total: number;
  pendingArrival: number;
  inTransit: number;
  /** completed / (completed + cancelled), or 0 when none decided yet */
  deliverySuccess: number;
};

export type OfferRecord = {
  offerId: number;
  orderId: number;
  driverId: number;
  driverName: string;
  proposedPrice: number;
  status: DbOfferStatus;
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
  createdAt: string;
};

export type DriverBidDetail = OfferRecord & {
  order: OrderRecord;
  assignment: AssignmentRecord | null;
};
