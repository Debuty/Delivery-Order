"use client";

import { useTranslation } from "react-i18next";
import type { DemoCarrierBid } from "@/features/marketplace/components/MerchantOrderDetails/types";
import { BuildingIcon, StarIcon, UserIcon } from "@/shared/icons";

type CarrierBidCardProps = {
  bid: DemoCarrierBid;
  accepted: boolean;
  disabled: boolean;
  onAccept: (bidId: string) => void;
};

export function CarrierBidCard({
  bid,
  accepted,
  disabled,
  onAccept,
}: CarrierBidCardProps) {
  const { t } = useTranslation();
  const AvatarIcon = bid.type === "company" ? BuildingIcon : UserIcon;

  return (
    <article
      className={`relative rounded-2xl border bg-white p-4 shadow-sm transition ${
        accepted
          ? "border-violet-400 ring-2 ring-violet-100"
          : "border-slate-200"
      }`}
    >
      {bid.recommended ? (
        <span className="absolute end-4 top-0 -translate-y-1/2 rounded-full bg-sky-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-sky-700">
          {t("marketplace.merchant.orderDetails.recommended")}
        </span>
      ) : null}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            <AvatarIcon className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="truncate font-semibold text-slate-900">{bid.name}</p>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1 font-medium text-amber-600">
                <StarIcon className="h-3.5 w-3.5" />
                {bid.rating.toFixed(1)}
              </span>
              <span>
                {t("marketplace.merchant.orderDetails.deliveries", {
                  count: bid.deliveryCount,
                })}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-5 sm:gap-8">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              {t("marketplace.merchant.orderDetails.eta")}
            </p>
            <p className="mt-0.5 text-sm font-semibold text-slate-900">
              {t("marketplace.merchant.orderDetails.etaDays", {
                count: bid.etaDays,
              })}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              {t("marketplace.merchant.orderDetails.bidAmount")}
            </p>
            <p className="mt-0.5 text-sm font-bold text-slate-900">
              ${bid.bidAmount.toLocaleString()}
            </p>
          </div>
          <button
            type="button"
            disabled={disabled}
            onClick={() => onAccept(bid.id)}
            className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
              accepted || bid.recommended
                ? "bg-violet-600 text-white hover:bg-violet-700"
                : "border border-violet-200 bg-white text-violet-700 hover:bg-violet-50"
            }`}
          >
            {accepted
              ? t("marketplace.merchant.orderDetails.accepted")
              : t("marketplace.merchant.orderDetails.acceptBid")}
          </button>
        </div>
      </div>
    </article>
  );
}
