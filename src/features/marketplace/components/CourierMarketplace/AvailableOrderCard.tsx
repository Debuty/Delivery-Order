"use client";

import { useTranslation } from "react-i18next";
import type { DriverOrder } from "@/features/marketplace/types";
import { ClockIcon, PackageIcon } from "@/shared/icons";

type AvailableOrderCardProps = {
  order: DriverOrder;
  onPlaceBid: (orderId: number) => void;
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
    <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {order.hasMyBid ? (
            <span className="inline-flex rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-emerald-700">
              {t("marketplace.courier.alreadyBid")}
            </span>
          ) : null}
          <p
            className={`text-sm font-semibold text-slate-900 ${
              order.hasMyBid ? "mt-2" : ""
            }`}
          >
            {t("marketplace.courier.marketplace.orderId", {
              id: order.orderId,
            })}
          </p>
        </div>
        <p className="shrink-0 text-2xl font-bold text-blue-600">
          ${order.merchantOfferedPrice.toLocaleString()}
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

      <div className="mt-5 flex items-start gap-3 rounded-xl bg-slate-50 px-3 py-3">
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-slate-500 shadow-sm">
          <PackageIcon className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-900">
            {order.orderDescription?.trim() ||
              t("marketplace.courier.marketplace.noDescription")}
          </p>
          {metaParts.length > 0 ? (
            <p className="text-xs text-slate-500">{metaParts.join(" • ")}</p>
          ) : null}
        </div>
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <p className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
          <ClockIcon className="h-3.5 w-3.5" />
          {order.specialInstructions?.trim()
            ? order.specialInstructions
            : t("marketplace.courier.marketplace.openForBids")}
        </p>
        <button
          type="button"
          disabled={order.hasMyBid}
          onClick={() => onPlaceBid(order.orderId)}
          className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {order.hasMyBid
            ? t("marketplace.courier.alreadyBid")
            : t("marketplace.courier.placeBid.action")}
        </button>
      </div>
    </article>
  );
}
