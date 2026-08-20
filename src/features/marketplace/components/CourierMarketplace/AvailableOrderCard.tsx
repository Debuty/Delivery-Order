"use client";

import { useTranslation } from "react-i18next";
import type { DriverOrder } from "@/features/marketplace/types";
import { ClockIcon, PackageIcon } from "@/shared/icons";
import { formatEgp } from "@/shared/utils/helpers";

type AvailableOrderCardProps = {
  order: DriverOrder;
  onPlaceBid: (orderId: number) => void;
  onAcceptMerchantPrice: (
    orderId: number,
    merchantOfferedPrice: number,
  ) => void;
  isAcceptingPrice?: boolean;
};

function formatAddress(address: string | null) {
  const trimmed = address?.trim();
  return trimmed ? trimmed : "—";
}

function formatCreatedAt(iso: string, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function AvailableOrderCard({
  order,
  onPlaceBid,
  onAcceptMerchantPrice,
  isAcceptingPrice = false,
}: AvailableOrderCardProps) {
  const { t, i18n } = useTranslation();

  const metaParts = [
    order.estimatedDistance != null
      ? `${order.estimatedDistance.toLocaleString()} ${t("marketplace.courier.marketplace.km")}`
      : null,
    order.estimatedDuration != null
      ? t("marketplace.courier.marketplace.etaMinutes", {
          count: order.estimatedDuration,
        })
      : null,
    t("marketplace.courier.marketplace.bidCount", { count: order.bidCount }),
  ].filter(Boolean);

  return (
    <article className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-900">
            {t("marketplace.courier.marketplace.orderId", {
              id: order.orderId,
            })}
          </p>
        </div>
        <p className="shrink-0 text-2xl font-bold text-blue-600">
          {formatEgp(order.merchantOfferedPrice, i18n.language)}
        </p>
      </div>

      <div className="relative mt-5 space-y-4 ps-5">
        <span
          className="absolute bottom-2 start-[0.4375rem] top-2 w-px bg-slate-200"
          aria-hidden
        />
        <div className="relative">
          <span className="absolute start-[-1.125rem] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-violet-600 bg-white" />
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            {t("marketplace.courier.marketplace.pickup")}
          </p>
          <p className="text-sm font-semibold text-slate-900">
            {formatAddress(order.pickupAddress)}
          </p>
          <p className="text-xs text-slate-500">
            {formatCreatedAt(order.createdAt, i18n.language)}
          </p>
        </div>
        <div className="relative">
          <span className="absolute start-[-1.125rem] top-1.5 h-2.5 w-2.5 rounded-full bg-violet-600" />
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            {t("marketplace.courier.marketplace.delivery")}
          </p>
          <p className="text-sm font-semibold text-slate-900">
            {formatAddress(order.deliveryAddress)}
          </p>
        </div>
      </div>

      <div className="mt-5 flex min-w-0 items-start gap-3 rounded-xl bg-slate-50 px-3 py-3">
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-slate-500 shadow-sm">
          <PackageIcon className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="scrollbar-modern max-h-24 overflow-y-auto overflow-x-hidden">
            <p className="break-words text-sm font-semibold leading-relaxed text-slate-900">
              {order.orderDescription?.trim() ||
                t("marketplace.courier.marketplace.noDescription")}
            </p>
          </div>
          {metaParts.length > 0 ? (
            <p className="mt-1 text-xs text-slate-500">{metaParts.join(" • ")}</p>
          ) : null}
        </div>
      </div>

      <div className="mt-auto flex min-w-0 flex-col gap-3 border-t border-slate-100 pt-4">
        <div className="flex min-w-0 items-start gap-1.5">
          <ClockIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
          <div className="scrollbar-modern max-h-24 min-w-0 flex-1 overflow-y-auto overflow-x-hidden rounded-xl bg-slate-50 px-2.5 py-2">
            <p className="break-words text-xs font-medium leading-relaxed text-slate-600">
              {order.specialInstructions?.trim()
                ? order.specialInstructions
                : t("marketplace.courier.marketplace.openForBids")}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          <button
            type="button"
            disabled={isAcceptingPrice}
            onClick={() =>
              onAcceptMerchantPrice(order.orderId, order.merchantOfferedPrice)
            }
            className="rounded-xl border border-violet-200 bg-white px-4 py-2 text-sm font-semibold text-violet-700 transition hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isAcceptingPrice
              ? t("marketplace.loading")
              : t("marketplace.courier.placeBid.acceptMerchantPrice")}
          </button>
          <button
            type="button"
            disabled={isAcceptingPrice}
            onClick={() => onPlaceBid(order.orderId)}
            className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {t("marketplace.courier.placeBid.action")}
          </button>
        </div>
      </div>
    </article>
  );
}
