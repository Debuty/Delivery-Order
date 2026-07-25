export type DemoCourierBidStatus = "pending" | "accepted" | "rejected";

export type DemoCourierBid = {
  id: string;
  orderId: string;
  status: DemoCourierBidStatus;
  meta: string;
  pickupCity: string;
  deliveryCity: string;
  cargoType: string;
  date: string;
  amount: number;
  priceLabel: "yourBid" | "agreedPrice";
  action: "viewOrder" | "confirmLoad" | "viewHistory";
};
