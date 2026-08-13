export type OrderStatus =
  | "pending"
  | "accepted"
  | "in_progress"
  | "completed"
  | "cancelled";

export type AssignmentStatus =
  | "assigned"
  | "picked_up"
  | "in_transit"
  | "delivered";

export type OfferStatus = "pending" | "accepted" | "rejected";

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
  status: OrderStatus;
  bidCount: number;
  createdAt: string;
  updatedAt: string;
};

export type DriverOrder = Order & { hasMyBid: boolean };

export type OrderStats = {
  total: number;
  pendingArrival: number;
  inTransit: number;
  deliverySuccess: number;
};

export type Offer = {
  offerId: number;
  orderId: number;
  driverId: number;
  driverName: string;
  proposedPrice: number;
  status: OfferStatus;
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
