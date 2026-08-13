import type { Order } from "@/features/marketplace/types";

const STORAGE_KEY_PREFIX = "merchant-order:";

function storageKey(orderId: string | number): string {
  return `${STORAGE_KEY_PREFIX}${orderId}`;
}

export function stashMerchantOrder(order: Order): void {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(storageKey(order.orderId), JSON.stringify(order));
}

export function readMerchantOrder(orderId: string | number): Order | null {
  if (typeof window === "undefined") return null;

  const raw = sessionStorage.getItem(storageKey(orderId));
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as Order;
    if (!parsed || Number(parsed.orderId) !== Number(orderId)) return null;
    return parsed;
  } catch {
    return null;
  }
}
