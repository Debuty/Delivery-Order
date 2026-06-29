export function searchParamsFromRequest(request: Request): URLSearchParams {
  return new URL(request.url).searchParams;
}
