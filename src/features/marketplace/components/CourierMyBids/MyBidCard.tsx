"use client";

import { useTranslation } from "react-i18next";
import type { Offer, OfferStatus } from "@/features/marketplace/types";
import { PackageIcon } from "@/shared/icons";

type MyBidCardProps = {
  bid: Offer;
};

const statusStyles: Record<OfferStatus, string> = {
  pending: "bg-amber-100 text-amber-800",
  accepted: "bg-emerald-100 text-emerald-700",
  rejected: "bg-red-100 text-red-700",
};

function formatDate(iso: string, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(iso));
}

export function MyBidCard({ bid }: MyBidCardProps) {
  const { t, i18n } = useTranslation();
  const isRejected = bid.status === "rejected";
  const isAccepted = bid.status === "accepted";
  const isPending = bid.status === "pending";
  const priceLabel = isAccepted ? "agreedPrice" : "yourBid";

  function handleAction() {
    if (isAccepted) {
      console.log("Open delivery status update:", bid.offerId, bid.orderId);
      return;
    }
    if (isPending) {
      console.log("View bid details:", bid.offerId, bid.orderId);
    }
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
        <p className="text-xs font-medium text-slate-400">
          {t("marketplace.courier.myBidsPage.orderId", { id: bid.orderId })}
        </p>
      </div>

      <div className="mt-5 space-y-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            {t("marketplace.courier.myBidsPage.notes")}
          </p>
          <p className="mt-1 inline-flex items-start gap-1.5 text-sm font-medium text-slate-800">
            <PackageIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span>
              {bid.deliveryNotes?.trim() ||
                t("marketplace.courier.myBidsPage.noNotes")}
            </span>
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              {t("marketplace.courier.myBidsPage.merchantOffer")}
            </p>
            <p className="mt-1 text-sm font-medium text-slate-800">
              $
              {(bid.merchantOfferedPrice ?? 0).toLocaleString(undefined, {
                minimumFractionDigits: 2,
              })}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              {t("marketplace.courier.myBidsPage.date")}
            </p>
            <p className="mt-1 text-sm font-medium text-slate-800">
              {formatDate(bid.createdAt, i18n.language)}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-auto flex items-end justify-between gap-3 border-t border-slate-100 pt-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            {t(`marketplace.courier.myBidsPage.priceLabels.${priceLabel}`)}
          </p>
          <p
            className={`mt-0.5 text-lg font-bold ${
              isAccepted ? "text-emerald-600" : "text-slate-900"
            }`}
          >
            $
            {bid.proposedPrice.toLocaleString(undefined, {
              minimumFractionDigits: 2,
            })}
          </p>
        </div>

        {isRejected ? null : (
          <button
            type="button"
            onClick={handleAction}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
              isAccepted
                ? "bg-violet-600 text-white hover:bg-violet-700"
                : "border border-violet-200 bg-white text-violet-700 hover:bg-violet-50"
            }`}
          >
            {isAccepted
              ? t("marketplace.courier.myBidsPage.actions.updateStatus")
              : t("marketplace.courier.myBidsPage.actions.viewDetails")}
          </button>
        )}
      </div>
    </article>
  );
}
