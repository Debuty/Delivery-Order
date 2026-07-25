export const ROUTES = {
  home: "/",
  login: "/login",
  merchant: "/merchant",
  courier: "/courier",
  courierBids: "/courier/bids",
  merchantOrder: (orderId: string) => `/merchant/orders/${orderId}`,
};
