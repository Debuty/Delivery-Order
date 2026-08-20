export type OrderStatus =
  | "pending"
  | "assigned"
  | "picked_up"
  | "in_transit"
  | "delivered"
  | "early_canceled";

export type AssignmentStatus =
  | "assigned"
  | "picked_up"
  | "in_transit"
  | "delivered"
  | "merchant_cancel"
  | "driver_cancel";

export type OfferStatus =
  | "pending"
  | "countered"
  | "accepted"
  | "blocked"
  | "withdrawn"
  | "closed";

export type OfferLastActionBy = "driver" | "merchant";

export type OfferCloseReason =
  | "another_offer_accepted"
  | "order_early_canceled";

export type PaginationMeta = {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

export type Order = {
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
  status: OrderStatus;
  bidCount: number;
  createdAt: string;
  updatedAt: string;
};

export type DriverOrder = Order;

export type OrderStats = {
  total: number;
  pendingArrival: number;
  inTransit: number;
  deliverySuccess: number;
};

export type MerchantOrderDetail = {
  order: Order;
  assignmentId: number | null;
};

export type Offer = {
  offerId: number;
  orderId: number;
  driverId: number;
  driverName: string;
  proposedPrice: number;
  merchantCounterPrice: number | null;
  status: OfferStatus;
  lastActionBy: OfferLastActionBy | null;
  closeReason: OfferCloseReason | null;
  deliveryNotes: string | null;
  createdAt: string;
  merchantOfferedPrice?: number;
  orderStatus?: OrderStatus;
};

export type Assignment = {
  assignmentId: number;
  orderId: number;
  offerId: number;
  driverId: number;
  agreedPrice: number;
  status: AssignmentStatus;
  pickupTime: string | null;
  deliveryTime: string | null;
  currentLatitude: number | null;
  currentLongitude: number | null;
  assignCount: number;
  createdAt: string;
};

export type DriverBidDetail = Offer & {
  order: Order;
  assignment: Assignment | null;
};

export type Paginated<T> = {
  data: T[];
  meta: PaginationMeta;
};
