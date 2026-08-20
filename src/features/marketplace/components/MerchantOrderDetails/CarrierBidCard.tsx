"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { Offer } from "@/features/marketplace/types";
import { UserIcon } from "@/shared/icons";
import { formatEgp } from "@/shared/utils/helpers";

type CarrierBidCardProps = {
  bid: Offer;
  accepted: boolean;
  disabled: boolean;
  accepting: boolean;
  busy: boolean;
  onAccept: (offerId: number) => void;
  onCounter: (offerId: number, merchantCounterPrice: number) => void;
  onBlock: (offerId: number) => void;
};

function PriceCell({ label, amount }: { label: string; amount: number }) {
  const { i18n } = useTranslation();

  return (
    <div className="min-w-[5.5rem] rounded-xl bg-slate-50 px-3 py-2">
      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
        {label}
      </p>
      <p className="mt-0.5 text-sm font-bold text-slate-900">
        {formatEgp(amount, i18n.language)}
      </p>
    </div>
  );
}

export function CarrierBidCard({
  bid,
  accepted,
  disabled,
  accepting,
  busy,
  onAccept,
  onCounter,
  onBlock,
}: CarrierBidCardProps) {
  const { t } = useTranslation();
  const [counterOpen, setCounterOpen] = useState(false);
  const [counterPrice, setCounterPrice] = useState(
    String(bid.merchantCounterPrice ?? bid.merchantOfferedPrice ?? bid.proposedPrice),
  );

  const isOpen = bid.status === "pending" || bid.status === "countered";
  const canCounter = bid.status === "pending";
  const hasMerchantCounter = bid.merchantCounterPrice != null;
  const merchantLatestPrice = hasMerchantCounter
    ? bid.merchantCounterPrice!
    : bid.merchantOfferedPrice;
  const showOriginalPrice =
    !hasMerchantCounter && bid.merchantOfferedPrice != null;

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

        <div className="flex flex-col items-stretch gap-3 sm:items-end">
          <div className="flex flex-wrap gap-2">
            {showOriginalPrice ? (
              <PriceCell
                label={t("marketplace.merchant.orderDetails.originalListedPrice")}
                amount={bid.merchantOfferedPrice!}
              />
            ) : merchantLatestPrice != null ? (
              <PriceCell
                label={t("marketplace.merchant.orderDetails.merchantLatestPrice")}
                amount={merchantLatestPrice}
              />
            ) : null}
            <PriceCell
              label={t("marketplace.merchant.orderDetails.courierLatestPrice")}
              amount={bid.proposedPrice}
            />
          </div>

          {isOpen && !accepted ? (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={disabled || busy}
                onClick={() => onAccept(bid.offerId)}
                className="rounded-xl border border-violet-200 bg-white px-3 py-2 text-sm font-semibold text-violet-700 transition hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {accepting
                  ? t("marketplace.loading")
                  : t("marketplace.merchant.orderDetails.acceptBid")}
              </button>
              <button
                type="button"
                disabled={disabled || busy || !canCounter}
                onClick={() => setCounterOpen((open) => !open)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {t("marketplace.merchant.orderDetails.counterBid")}
              </button>
              <button
                type="button"
                disabled={disabled || busy}
                onClick={() => onBlock(bid.offerId)}
                className="rounded-xl border border-red-200 bg-white px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {t("marketplace.merchant.orderDetails.blockBid")}
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled
              className="w-full rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white opacity-60 sm:w-auto"
            >
              {accepted || bid.status === "accepted"
                ? t("marketplace.merchant.orderDetails.accepted")
                : t(`marketplace.courier.myBidsPage.statuses.${bid.status}`)}
            </button>
          )}
        </div>
      </div>

      {counterOpen && canCounter && !accepted ? (
        <div className="mt-4 flex flex-wrap items-end gap-2 border-t border-slate-100 pt-4">
          <label className="min-w-[8rem] flex-1 text-xs font-medium text-slate-600">
            {t("marketplace.merchant.orderDetails.counterPrice")}
            <input
              type="number"
              min={1}
              step="0.01"
              value={counterPrice}
              onChange={(e) => setCounterPrice(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
          <button
            type="button"
            disabled={busy || !Number.isFinite(Number(counterPrice)) || Number(counterPrice) <= 0}
            onClick={() => {
              onCounter(bid.offerId, Number(counterPrice));
              setCounterOpen(false);
            }}
            className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
          >
            {t("marketplace.merchant.orderDetails.sendCounter")}
          </button>
        </div>
      ) : null}
    </article>
  );
}
