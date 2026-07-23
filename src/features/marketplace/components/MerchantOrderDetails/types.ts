export type DemoShipmentStatus =
  | "in_transit"
  | "pending"
  | "delivered"
  | "cancelled";

export type DemoCarrierBid = {
  id: string;
  name: string;
  type: "individual" | "company";
  rating: number;
  deliveryCount: number;
  etaDays: number;
  bidAmount: number;
  recommended?: boolean;
  older?: boolean;
};

export type DemoMerchantOrder = {
  id: string;
  origin: string;
  destination: string;
  status: DemoShipmentStatus;
  date: string;
  time: string;
  pickupDate: string;
  deliveryDate: string;
  cargoType: string;
  weightLbs: number;
  merchantOfferedPrice: number;
  marketAverage: number;
  bids: DemoCarrierBid[];
};
