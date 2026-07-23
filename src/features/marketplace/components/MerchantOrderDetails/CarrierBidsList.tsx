"use client";

import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { CarrierBidCard } from "@/features/marketplace/components/MerchantOrderDetails/CarrierBidCard";
import type { DemoCarrierBid } from "@/features/marketplace/components/MerchantOrderDetails/types";
import {
  ChevronDownIcon,
  FilterIcon,
  SortIcon,
} from "@/shared/icons";

type SortMode = "recommended" | "priceAsc" | "priceDesc" | "rating";

type CarrierBidsListProps = {
  bids: DemoCarrierBid[];
  acceptedBidId: string | null;
  canAccept: boolean;
  onAccept: (bidId: string) => void;
};

export function CarrierBidsList({
  bids,
  acceptedBidId,
  canAccept,
  onAccept,
}: CarrierBidsListProps) {
  const { t } = useTranslation();
  const [showOlder, setShowOlder] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>("recommended");
  const [companiesOnly, setCompaniesOnly] = useState(false);

  const visibleBids = useMemo(() => {
    let next = bids.filter((bid) => (showOlder ? true : !bid.older));

    if (companiesOnly) {
      next = next.filter((bid) => bid.type === "company");
    }

    next = [...next].sort((a, b) => {
      switch (sortMode) {
        case "priceAsc":
          return a.bidAmount - b.bidAmount;
        case "priceDesc":
          return b.bidAmount - a.bidAmount;
        case "rating":
          return b.rating - a.rating;
        case "recommended":
        default:
          return Number(Boolean(b.recommended)) - Number(Boolean(a.recommended));
      }
    });

    return next;
  }, [bids, showOlder, companiesOnly, sortMode]);

  const olderCount = bids.filter((bid) => bid.older).length;

  function cycleSort() {
    const modes: SortMode[] = ["recommended", "priceAsc", "priceDesc", "rating"];
    const index = modes.indexOf(sortMode);
    setSortMode(modes[(index + 1) % modes.length]);
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-slate-900">
          {t("marketplace.merchant.orderDetails.carrierBids", {
            count: bids.length,
          })}
        </h2>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setCompaniesOnly((value) => !value)}
            aria-pressed={companiesOnly}
            aria-label={t("marketplace.merchant.orderDetails.filterBids")}
            className={`rounded-lg p-2 transition ${
              companiesOnly
                ? "bg-violet-100 text-violet-700"
                : "text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            }`}
          >
            <FilterIcon className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={cycleSort}
            aria-label={t("marketplace.merchant.orderDetails.sortBids")}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          >
            <SortIcon className="h-4 w-4" />
          </button>
        </div>
      </div>

      {visibleBids.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-4 py-10 text-center text-sm text-slate-500">
          {t("marketplace.merchant.orderDetails.noBids")}
        </div>
      ) : (
        <div className="space-y-3">
          {visibleBids.map((bid) => (
            <CarrierBidCard
              key={bid.id}
              bid={bid}
              accepted={acceptedBidId === bid.id}
              disabled={!canAccept || (acceptedBidId !== null && acceptedBidId !== bid.id)}
              onAccept={onAccept}
            />
          ))}
        </div>
      )}

      {olderCount > 0 ? (
        <button
          type="button"
          onClick={() => setShowOlder((value) => !value)}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-violet-600 transition hover:text-violet-800"
        >
          {showOlder
            ? t("marketplace.merchant.orderDetails.hideOlderBids")
            : t("marketplace.merchant.orderDetails.viewOlderBids")}
          <ChevronDownIcon
            className={`h-4 w-4 transition-transform ${showOlder ? "rotate-180" : ""}`}
          />
        </button>
      ) : null}
    </section>
  );
}
