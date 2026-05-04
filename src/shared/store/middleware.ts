import {
  FLUSH,
  PAUSE,
  PERSIST,
  persistStore,
  PURGE,
  REGISTER,
  REHYDRATE,
} from "redux-persist";
import type { Middleware } from "@reduxjs/toolkit";
import { authApi } from "@/features/auth/api/authApi";
import { ordersApi } from "@/features/orders/api/ordersApi";

export const rtkQueryMiddleware: Middleware[] = [
  authApi.middleware,
  ordersApi.middleware,
];

export const persistActions = [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER];
export { persistStore };
