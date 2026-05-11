"use client";

import type { ReactNode } from "react";
import { useEffect } from "react";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { AuthHydrator } from "@/providers/AuthHydrator";
import { registerInterceptors } from "@/shared/api-client/interceptors";
import { persistor, store } from "@/shared/store";

type ReduxProviderProps = {
  children: ReactNode;
};

export function ReduxProvider({ children }: ReduxProviderProps) {
  useEffect(() => {
    registerInterceptors();
  }, []);

  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <AuthHydrator />
        {children}
      </PersistGate>
    </Provider>
  );
}
