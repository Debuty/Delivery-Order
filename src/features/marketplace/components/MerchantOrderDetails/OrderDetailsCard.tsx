"use client";

import { useTranslation } from "react-i18next";
import { StatusBadge } from "@/features/marketplace/components/StatusBadge";
import type { Order } from "@/features/marketplace/types";
import { EllipsisVerticalIcon, LocationIcon } from "@/shared/icons";

type OrderDetailsCardProps = {
  order: Order;
};

function formatShortDate(iso: string, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(iso));
}

export function OrderDetailsCard({ order }: OrderDetailsCardProps) {
  const { t, i18n } = useTranslation();
  const isBiddingOpen = order.status === "pending";
  const createdLabel = formatShortDate(order.createdAt, i18n.language);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            #{order.orderId}
          </h2>
          <div className="mt-2">
            <StatusBadge
              status={order.status}
              label={
                isBiddingOpen
                  ? t("marketplace.merchant.orderDetails.biddingOpen")
                  : undefined
              }
            />
          </div>
        </div>
        <button
          type="button"
          aria-label={t("marketplace.merchant.orderDetails.moreActions")}
          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-50 hover:text-slate-600"
        >
          <EllipsisVerticalIcon className="h-5 w-5" />
        </button>
      </div>

      <div className="relative mt-6 space-y-5 ps-6">
        <span
          className="absolute bottom-3 start-[0.6875rem] top-3 w-px bg-slate-200"
          aria-hidden
        />

        <div className="relative">
          <span className="absolute start-[-1.375rem] top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-violet-600 ring-4 ring-white" />
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            {t("marketplace.merchant.orderDetails.pickup")}
          </p>
          <p className="mt-0.5 text-base font-semibold text-slate-900">
            {order.pickupAddress?.trim() || "—"}
          </p>
          <p className="text-sm text-slate-500">{createdLabel}</p>
          {order.requestedPickupTime ? (
            <p className="text-sm text-violet-700">
              {t("marketplace.postLoad.fields.requestedPickupTime")}:{" "}
              {formatShortDate(order.requestedPickupTime, i18n.language)}
            </p>
          ) : null}
        </div>

        <div className="relative">
          <span className="absolute start-[-1.375rem] top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 border-violet-600 bg-white ring-4 ring-white" />
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            {t("marketplace.merchant.orderDetails.delivery")}
          </p>
          <p className="mt-0.5 text-base font-semibold text-slate-900">
            {order.deliveryAddress?.trim() || "—"}
          </p>
          <p className="text-sm text-slate-500">
            {order.estimatedDuration != null
              ? t("marketplace.merchant.orderDetails.etaMinutes", {
                  count: order.estimatedDuration,
                })
              : createdLabel}
          </p>
        </div>
      </div>

      <div className="mt-6 grid min-w-0 grid-cols-2 gap-4 border-t border-slate-100 pt-5">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            {t("marketplace.merchant.orderDetails.description")}
          </p>
          <div className="scrollbar-modern mt-1 max-h-24 min-w-0 overflow-y-auto overflow-x-hidden rounded-xl bg-slate-50 px-2.5 py-2">
            <p className="break-words text-sm font-semibold leading-relaxed text-slate-900">
              {order.orderDescription?.trim() || "—"}
            </p>
          </div>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            {t("marketplace.merchant.orderDetails.distance")}
          </p>
          <p className="mt-1 text-sm font-semibold text-slate-900">
            {order.estimatedDistance != null
              ? `${order.estimatedDistance.toLocaleString()} ${t("marketplace.merchant.orderDetails.km")}`
              : "—"}
          </p>
        </div>
      </div>

      <div className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-gradient-to-br from-slate-50 to-violet-50">
        <div className="relative h-36 w-full">
          <div className="absolute inset-0 opacity-40">
            <div className="absolute left-[12%] top-[28%] h-2 w-2 rounded-full bg-violet-500" />
            <div className="absolute left-[28%] top-[42%] h-1.5 w-1.5 rounded-full bg-violet-400" />
            <div className="absolute left-[48%] top-[35%] h-2 w-2 rounded-full bg-violet-500" />
            <div className="absolute left-[68%] top-[50%] h-1.5 w-1.5 rounded-full bg-violet-400" />
            <div className="absolute left-[84%] top-[38%] h-2 w-2 rounded-full bg-violet-600" />
            <svg
              className="absolute inset-0 h-full w-full text-violet-400"
              viewBox="0 0 320 144"
              fill="none"
              aria-hidden
            >
              <path
                d="M40 48 C 90 90, 140 30, 180 55 S 260 80, 290 45"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeDasharray="6 6"
              />
            </svg>
          </div>
          <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 bg-white/80 px-3 py-2 text-xs font-medium text-slate-600 backdrop-blur-sm">
            <LocationIcon className="h-3.5 w-3.5 text-violet-600" />
            {t("marketplace.merchant.orderDetails.routePreview")}
          </div>
        </div>
      </div>
    </section>
  );
}
