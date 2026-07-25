export type DemoCourierOrderBadge =
  | "active_bid"
  | "pending"
  | "urgent"
  | "standard";

export type DemoCourierOrder = {
  id: string;
  badge: DemoCourierOrderBadge;
  price: number;
  currentLowBid: number;
  pickupCity: string;
  pickupAt: string;
  deliveryCity: string;
  deliveryAt: string;
  cargoType: string;
  vehicleType: string;
  weightLbs: number;
  hoursRemaining: number;
};
