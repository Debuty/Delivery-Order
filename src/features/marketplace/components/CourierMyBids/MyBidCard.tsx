"use client";

import { useTranslation } from "react-i18next";
import type {
  DemoCourierBid,
  DemoCourierBidStatus,
} from "@/features/marketplace/components/CourierMyBids/types";
import { PackageIcon } from "@/shared/icons";

type MyBidCardProps = {
  bid: DemoCourierBid;
};

const statusStyles: Record<DemoCourierBidStatus, string> = {
  pending: "bg-amber-100 text-amber-800",
  accepted: "bg-emerald-100 text-emerald-700",
  rejected: "bg-red-100 text-red-700",
};

export function MyBidCard({ bid }: MyBidCardProps) {
  const { t } = useTranslation();
  const isRejected = bid.status === "rejected";

  function handleAction() {
    console.log("My Bids action:", bid.action, bid.id);
  }

  return (
    <article
      className={`flex flex-col rounded-2xl border bg-white p-4 shadow-sm ${
        isRejected ? "border-slate-200 opacity-75" : "border-slate-200"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <span
          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${statusStyles[bid.status]}`}
        >
          {t(`marketplace.courier.myBidsPage.statuses.${bid.status}`)}
        </span>
        <p className="text-xs font-medium text-slate-400">{bid.meta}</p>
      </div>

      <div className="relative mt-5 space-y-4 ps-5">
        <span
          className="absolute bottom-2 start-[0.4375rem] top-2 w-px bg-slate-200"
          aria-hidden
        />
        <div className="relative">
          <span className="absolute start-[-1.125rem] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-violet-600 bg-white" />
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            {t("marketplace.courier.myBidsPage.pickup")}
          </p>
          <p className="text-sm font-semibold text-slate-900">{bid.pickupCity}</p>
        </div>
        <div className="relative">
          <span className="absolute start-[-1.125rem] top-1.5 h-2.5 w-2.5 rounded-full bg-violet-600" />
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            {t("marketplace.courier.myBidsPage.delivery")}
          </p>
          <p className="text-sm font-semibold text-slate-900">
            {bid.deliveryCity}
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            {t("marketplace.courier.myBidsPage.cargo")}
          </p>
          <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-slate-800">
            <PackageIcon className="h-3.5 w-3.5 text-slate-400" />
            {bid.cargoType}
          </p>
        </div>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            {t("marketplace.courier.myBidsPage.date")}
          </p>
          <p className="mt-1 text-sm font-medium text-slate-800">{bid.date}</p>
        </div>
      </div>

      <div className="mt-auto flex items-end justify-between gap-3 border-t border-slate-100 pt-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            {t(`marketplace.courier.myBidsPage.priceLabels.${bid.priceLabel}`)}
          </p>
          <p
            className={`mt-0.5 text-lg font-bold ${
              bid.priceLabel === "agreedPrice"
                ? "text-emerald-600"
                : "text-slate-900"
            }`}
          >
            ${bid.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
        </div>
        <button
          type="button"
          onClick={handleAction}
          className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
            bid.action === "confirmLoad"
              ? "bg-violet-600 text-white hover:bg-violet-700"
              : bid.action === "viewHistory"
                ? "border border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100"
                : "border border-violet-200 bg-white text-violet-700 hover:bg-violet-50"
          }`}
        >
          {t(`marketplace.courier.myBidsPage.actions.${bid.action}`)}
        </button>
      </div>
    </article>
  );
}
