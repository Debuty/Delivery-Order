export const ROUTES = {
  home: "/",
  login: "/login",
  merchant: "/merchant",
  courier: "/courier",
  merchantOrder: (orderId: string) => `/merchant/orders/${orderId}`,
};
