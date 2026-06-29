import { parseApiError } from "@/shared/utils/parseApiError";

export function parseAuthError(error: unknown): string {
  return parseApiError(error);
}
