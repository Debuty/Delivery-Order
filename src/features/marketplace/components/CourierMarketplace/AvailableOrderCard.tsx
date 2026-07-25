"use client";

import { useTranslation } from "react-i18next";
import type {
  DemoCourierOrder,
  DemoCourierOrderBadge,
} from "@/features/marketplace/components/CourierMarketplace/types";
import { ClockIcon, PackageIcon } from "@/shared/icons";

type AvailableOrderCardProps = {
  order: DemoCourierOrder;
  onPlaceBid: (orderId: string) => void;
};

const badgeStyles: Record<DemoCourierOrderBadge, string> = {
  active_bid: "bg-emerald-100 text-emerald-700",
  pending: "bg-slate-100 text-slate-600",
  urgent: "bg-orange-100 text-orange-700",
  standard: "bg-slate-100 text-slate-600",
};

export function AvailableOrderCard({
  order,
  onPlaceBid,
}: AvailableOrderCardProps) {
  const { t } = useTranslation();

  return (
    <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span
            className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${badgeStyles[order.badge]}`}
          >
            {t(`marketplace.courier.marketplace.badges.${order.badge}`)}
          </span>
          <p className="mt-2 text-sm font-semibold text-slate-900">
            {t("marketplace.courier.marketplace.orderId", { id: order.id })}
          </p>
        </div>
        <p className="shrink-0 text-2xl font-bold text-blue-600">
          ${order.price.toLocaleString()}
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
            {order.pickupCity}
          </p>
          <p className="text-xs text-slate-500">{order.pickupAt}</p>
        </div>
        <div className="relative">
          <span className="absolute start-[-1.125rem] top-1.5 h-2.5 w-2.5 rounded-full bg-violet-600" />
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            {t("marketplace.courier.marketplace.delivery")}
          </p>
          <p className="text-sm font-semibold text-slate-900">
            {order.deliveryCity}
          </p>
          <p className="text-xs text-slate-500">{order.deliveryAt}</p>
        </div>
      </div>

      <div className="mt-5 flex items-start gap-3 rounded-xl bg-slate-50 px-3 py-3">
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-slate-500 shadow-sm">
          <PackageIcon className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-900">
            {order.cargoType}
          </p>
          <p className="text-xs text-slate-500">
            {order.vehicleType} • {order.weightLbs.toLocaleString()}{" "}
            {t("marketplace.courier.marketplace.lbs")}
          </p>
        </div>
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <p className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
          <ClockIcon className="h-3.5 w-3.5" />
          {t("marketplace.courier.marketplace.hoursRemaining", {
            count: order.hoursRemaining,
          })}
        </p>
        <button
          type="button"
          onClick={() => onPlaceBid(order.id)}
          className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-violet-700"
        >
          {t("marketplace.courier.placeBid.action")}
        </button>
      </div>
    </article>
  );
}
