"use client";

import { useTranslation } from "react-i18next";
import type { Offer } from "@/features/marketplace/types";
import { UserIcon } from "@/shared/icons";

type CarrierBidCardProps = {
  bid: Offer;
  accepted: boolean;
  disabled: boolean;
  accepting: boolean;
  onAccept: (offerId: number) => void;
};

export function CarrierBidCard({
  bid,
  accepted,
  disabled,
  accepting,
  onAccept,
}: CarrierBidCardProps) {
  const { t } = useTranslation();

  return (
    <article
      className={`relative rounded-2xl border bg-white p-4 shadow-sm transition ${
        accepted
          ? "border-violet-400 ring-2 ring-violet-100"
          : "border-slate-200"
      }`}
    >
      {bid.status === "accepted" || accepted ? (
        <span className="absolute end-4 top-0 -translate-y-1/2 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
          {t("marketplace.merchant.orderDetails.accepted")}
        </span>
      ) : null}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            <UserIcon className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="truncate font-semibold text-slate-900">
              {bid.driverName || t("marketplace.merchant.orderDetails.carrier")}
            </p>
            {bid.deliveryNotes ? (
              <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                {bid.deliveryNotes}
              </p>
            ) : (
              <p className="mt-1 text-xs text-slate-400">
                {t("marketplace.merchant.orderDetails.bidStatus", {
                  status: bid.status.replace(/_/g, " "),
                })}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-5 sm:gap-8">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              {t("marketplace.merchant.orderDetails.bidAmount")}
            </p>
            <p className="mt-0.5 text-sm font-bold text-slate-900">
              ${bid.proposedPrice.toLocaleString()}
            </p>
          </div>
          <button
            type="button"
            disabled={disabled || accepting}
            onClick={() => onAccept(bid.offerId)}
            className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
              accepted || bid.status === "accepted"
                ? "bg-violet-600 text-white hover:bg-violet-700"
                : "border border-violet-200 bg-white text-violet-700 hover:bg-violet-50"
            }`}
          >
            {accepted || bid.status === "accepted"
              ? t("marketplace.merchant.orderDetails.accepted")
              : t("marketplace.merchant.orderDetails.acceptBid")}
          </button>
        </div>
      </div>
    </article>
  );
}
