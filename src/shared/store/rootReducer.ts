import { combineReducers } from "@reduxjs/toolkit";
import { authApi } from "@/features/auth/api/authApi";
import { ordersApi } from "@/features/orders/api/ordersApi";
import { authReducer } from "@/features/auth/store/authSlice";

export const rootReducer = combineReducers({
  auth: authReducer,
  [authApi.reducerPath]: authApi.reducer,
  [ordersApi.reducerPath]: ordersApi.reducer,
});

export type RootReducerState = ReturnType<typeof rootReducer>;
