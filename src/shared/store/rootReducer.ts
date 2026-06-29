import { combineReducers } from "@reduxjs/toolkit";
import { authApi } from "@/features/auth/api/authApi";
import { marketplaceApi } from "@/features/marketplace/api/marketplaceApi";
import { authReducer } from "@/features/auth/store/authSlice";

export const rootReducer = combineReducers({
  auth: authReducer,
  [authApi.reducerPath]: authApi.reducer,
  [marketplaceApi.reducerPath]: marketplaceApi.reducer,
});

export type RootReducerState = ReturnType<typeof rootReducer>;
