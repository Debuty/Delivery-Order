type ApiErrorBody = {
  error?: string;
  message?: string;
  details?: unknown;
};

export function parseApiError(error: unknown): string {
  if (!error || typeof error !== "object") {
    return "Something went wrong. Please try again.";
  }

  const data = (error as { data?: ApiErrorBody }).data;
  if (data?.error) return data.error;
  if (data?.message) return data.message;

  return "Something went wrong. Please try again.";
}
