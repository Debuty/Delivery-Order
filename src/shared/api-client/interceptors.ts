import { axiosInstance } from "./axiosInstance";

export function registerInterceptors() {
  axiosInstance.interceptors.request.use((config) => {
    if (typeof window === "undefined") {
      return config;
    }

    const persistedState = localStorage.getItem("persist:delivery-order");
    if (!persistedState) {
      return config;
    }

    try {
      const parsedPersistedState = JSON.parse(persistedState) as {
        auth?: string;
      };
      const authState = parsedPersistedState.auth
        ? (JSON.parse(parsedPersistedState.auth) as { token?: string | null })
        : null;
      const token = authState?.token;

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch {
      // Ignore malformed persisted state and continue request without token.
    }

    return config;
  });
}
