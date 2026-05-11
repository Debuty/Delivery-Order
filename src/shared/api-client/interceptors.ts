import { axiosInstance } from "./axiosInstance";

export function registerInterceptors() {
  axiosInstance.interceptors.request.use((config) => config);
}
